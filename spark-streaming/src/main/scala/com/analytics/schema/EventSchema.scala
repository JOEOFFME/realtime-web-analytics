package com.analytics.schema

import org.apache.spark.sql.types._

object EventSchema {
  val eventSchema: StructType = new StructType()
    .add("event_id",   StringType,    nullable = false)
    .add("event_time", StringType,    nullable = false)
    .add("event_type", StringType,    nullable = false)
    .add("user_id",    StringType,    nullable = false)
    .add("session_id", StringType,    nullable = false)
    .add("page",       StringType,    nullable = false)
    .add("product_id", StringType,    nullable = true)
    .add("category",   StringType,    nullable = true)
    .add("price",      DoubleType,    nullable = true)
    .add("device",     StringType,    nullable = false)
}
