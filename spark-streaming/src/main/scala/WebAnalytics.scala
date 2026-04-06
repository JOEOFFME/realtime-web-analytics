import org.apache.spark.sql.SparkSession
import org.apache.spark.sql.functions._
import org.apache.spark.sql.types._
import org.apache.spark.sql.DataFrame

object WebAnalytics {

  val pgUrl  = "jdbc:postgresql://localhost:5432/analytics"
  val pgProps = {
    val p = new java.util.Properties()
    p.setProperty("user", "analytics_user")
    p.setProperty("password", "analytics_pass")
    p.setProperty("driver", "org.postgresql.Driver")
    p
  }

  def main(args: Array[String]): Unit = {

    val spark = SparkSession.builder()
      .appName("WebAnalytics")
      .master("local[*]")
      .getOrCreate()

    spark.sparkContext.setLogLevel("WARN")

    val schema = StructType(Seq(
      StructField("event_id",   StringType),
      StructField("event_time", StringType),
      StructField("event_type", StringType),
      StructField("user_id",    StringType),
      StructField("session_id", StringType),
      StructField("page",       StringType),
      StructField("product_id", StringType),
      StructField("device",     StringType)
    ))

    val raw = spark.readStream
      .format("kafka")
      .option("kafka.bootstrap.servers", "localhost:9092")
      .option("subscribe", "web_events")
      .option("startingOffsets", "latest")
      .load()

    val events = raw.selectExpr("CAST(value AS STRING) as json")
      .select(from_json(col("json"), schema).as("data"))
      .select("data.*")
      .withColumn("event_time", to_timestamp(col("event_time")))

    val query = events.writeStream
      .outputMode("append")
      .foreachBatch { (df: DataFrame, batchId: Long) =>
        if (!df.isEmpty) {
          println(s"=== Batch $batchId: ${df.count()} events ===")
          df.show(false)

          val now       = new java.sql.Timestamp(System.currentTimeMillis())
          val oneMinLater = new java.sql.Timestamp(System.currentTimeMillis() + 60000)

          // event_type_counts
          df.groupBy("event_type")
            .count()
            .withColumn("window_start", lit(now))
            .withColumn("window_end", lit(oneMinLater))
            .select(col("window_start"), col("window_end"), col("event_type"), col("count"))
            .write.mode("append").jdbc(pgUrl, "event_type_counts", pgProps)

          // top_pages
          df.groupBy("page")
            .count()
            .withColumn("window_start", lit(now))
            .withColumn("window_end", lit(oneMinLater))
            .select(col("window_start"), col("window_end"), col("page"), col("count").as("visit_count"))
            .write.mode("append").jdbc(pgUrl, "top_pages", pgProps)

          // events_per_minute
          df.groupBy()
            .count()
            .withColumn("window_start", lit(now))
            .withColumn("window_end", lit(oneMinLater))
            .select(col("window_start"), col("window_end"), col("count").as("event_count"))
            .write.mode("append").jdbc(pgUrl, "events_per_minute", pgProps)

          // product_activity
          val products = df.filter(col("product_id").isNotNull && col("product_id") =!= "null")
          if (!products.isEmpty) {
            products.groupBy("product_id")
              .count()
              .withColumn("window_start", lit(now))
              .withColumn("window_end", lit(oneMinLater))
              .withColumn("category", lit("unknown"))
              .withColumn("revenue", lit(0.0))
              .select(col("window_start"), col("window_end"), col("product_id"), col("category"), col("count").as("total_events"), col("revenue"))
              .write.mode("append").jdbc(pgUrl, "product_activity", pgProps)
          }

          println(s"=== Batch $batchId written to PostgreSQL ===")
        }
      }.start()

    query.awaitTermination()
  }
}
