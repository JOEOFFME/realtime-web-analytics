package com.analytics

import org.apache.spark.sql.SparkSession
import com.analytics.ingestion.KafkaReader
import com.analytics.processing._
import com.analytics.sink.ParquetWriter

object Main {
  def main(args: Array[String]): Unit = {

    val spark = SparkSession.builder()
      .appName("Realtime Web Analytics")
      .master("local[*]")
      .getOrCreate()

    // 1. Ingestion
    val rawStream = KafkaReader.readStream(spark, "localhost:9092", "web_events")

    // 2. Parsing
    val parsedStream = Parser.parseJson(rawStream)

    // 3. Cleaning
    val cleanStream = Cleaner.cleanData(parsedStream)

    // 4. Aggregations
    val eventsPerMin = Aggregator.eventsPerMinute(cleanStream)
    val eventTypeDist = Aggregator.eventTypeDistribution(cleanStream)
    val topPages = Aggregator.topPagesVisited(cleanStream)
    val productAct = Aggregator.productActivity(cleanStream)

    // 5. Sinks
    ParquetWriter.writeStream(eventsPerMin, "events_per_minute", "events_per_minute")
    ParquetWriter.writeStream(eventTypeDist, "event_type_counts", "event_type_counts")
    ParquetWriter.writeStream(topPages, "top_pages", "top_pages")
    ParquetWriter.writeStream(productAct, "product_activity", "product_activity")

    // Optional: Print to console for debugging
    /*
    cleanStream.writeStream
      .outputMode("append")
      .format("console")
      .option("truncate", "false")
      .start()
    */

    // Keep Spark running
    spark.streams.awaitAnyTermination()
  }
}
