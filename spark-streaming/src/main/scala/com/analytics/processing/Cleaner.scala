package com.analytics.processing

import org.apache.spark.sql.DataFrame
import org.apache.spark.sql.functions._

object Cleaner {
  def cleanData(parsedStream: DataFrame): DataFrame = {
    parsedStream
      .withColumn("event_time", to_timestamp(col("event_time")))
      .filter(col("event_id").isNotNull)
      .filter(col("event_time").isNotNull)
      .filter(col("event_type").isNotNull)
      .withColumn("device", lower(col("device")))
      .withColumn("page", lower(col("page")))
  }
}
