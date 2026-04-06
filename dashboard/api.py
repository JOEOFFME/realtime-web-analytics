from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import psycopg2
import psycopg2.extras

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_conn():
    return psycopg2.connect(
        host="localhost", port=5432,
        dbname="analytics", user="analytics_user", password="analytics_pass"
    )

@app.get("/events_per_minute")
def events_per_minute():
    conn = get_conn()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute("SELECT window_start, event_count FROM events_per_minute ORDER BY window_start DESC LIMIT 20")
    rows = cur.fetchall()
    conn.close()
    return [dict(r) for r in rows]

@app.get("/event_type_counts")
def event_type_counts():
    conn = get_conn()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute("SELECT event_type, SUM(count) as count FROM event_type_counts GROUP BY event_type")
    rows = cur.fetchall()
    conn.close()
    return [dict(r) for r in rows]

@app.get("/top_pages")
def top_pages():
    conn = get_conn()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute("SELECT page, SUM(visit_count) as visit_count FROM top_pages GROUP BY page ORDER BY visit_count DESC LIMIT 10")
    rows = cur.fetchall()
    conn.close()
    return [dict(r) for r in rows]

@app.get("/product_activity")
def product_activity():
    conn = get_conn()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute("SELECT product_id, SUM(total_events) as revenue FROM product_activity GROUP BY product_id ORDER BY revenue DESC LIMIT 10")
    rows = cur.fetchall()
    conn.close()
    return [dict(r) for r in rows]
