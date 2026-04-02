package com.analytics.processing

import org.apache.spark.sql.DataFrame
import org.apache.spark.sql.functions._

object Aggregator {

  def eventsPerMinute(cleanStream: DataFrame): DataFrame = {
    cleanStream
      .withWatermark("event_time", "2 minutes")
      .groupBy(window(col("event_time"), "1 minute"))
      .count()
      .withColumnRenamed("count", "event_count")
  }

  def eventTypeDistribution(cleanStream: DataFrame): DataFrame = {
    cleanStream
      .withWatermark("event_time", "2 minutes")
      .groupBy(
        window(col("event_time"), "1 minute"),
        col("event_type")
      )
      .count()
  }

  def topPagesVisited(cleanStream: DataFrame): DataFrame = {
    cleanStream
      .withWatermark("event_time", "2 minutes")
      .groupBy(
        window(col("event_time"), "1 minute"),
        col("page")
      )
      .count()
      .withColumnRenamed("count", "visit_count")
  }

  def productActivity(cleanStream: DataFrame): DataFrame = {
    cleanStream
      .filter(col("product_id").isNotNull)
      .withWatermark("event_time", "2 minutes")
      .groupBy(
        window(col("event_time"), "1 minute"),
        col("product_id"),
        col("category")
      )
      .agg(
        count("*").as("total_events"),
        sum(when(col("event_type") === "purchase", col("price")).otherwise(0)).as("revenue")
      )
  }
}
