package com.analytics.sink

import org.apache.spark.sql.DataFrame
import org.apache.spark.sql.streaming.Trigger

object ParquetWriter {
  def writeStream(df: DataFrame, outputFolder: String, checkpointFolder: String): Unit = {
    df.writeStream
      .outputMode("append")
      .format("parquet")
      .option("path", s"../analytics/output/$outputFolder")
      .option("checkpointLocation", s"../analytics/checkpoints/$checkpointFolder")
      .trigger(Trigger.ProcessingTime("10 seconds"))
      .start()
  }
}
