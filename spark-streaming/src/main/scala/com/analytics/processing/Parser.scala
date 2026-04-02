package com.analytics.processing

import org.apache.spark.sql.DataFrame
import org.apache.spark.sql.functions._
import com.analytics.schema.EventSchema

object Parser {
  def parseJson(rawStream: DataFrame): DataFrame = {
    rawStream
      .selectExpr("CAST(value AS STRING) as json_str")
      .select(from_json(col("json_str"), EventSchema.eventSchema).as("data"))
      .select("data.*")
  }
}
