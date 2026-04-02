package com.analytics.ingestion

import org.apache.spark.sql.{DataFrame, SparkSession}

object KafkaReader {
  def readStream(spark: SparkSession, bootstrapServers: String, topic: String): DataFrame = {
    spark.readStream
      .format("kafka")
      .option("kafka.bootstrap.servers", bootstrapServers)
      .option("subscribe", topic)
      .option("startingOffsets", "earliest")
      .option("failOnDataLoss", "false")
      .load()
  }
}
