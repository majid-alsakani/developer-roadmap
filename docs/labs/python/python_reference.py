"""Reference solutions for Python Practice. Try the starter before reading.
Run in the same directory as python_practice.py: python python_reference.py
"""
import asyncio
import csv
import io
import re
import sys

from python_practice import run_tests


def summarize_orders(csv_text):
    rows=csv.reader(io.StringIO(csv_text, newline=""))
    if next(rows,None)!=["order_id","price_cents","quantity"]:
        raise ValueError("Missing or invalid header")
    seen=set()
    total=accepted=rejected=0
    for row in rows:
        if len(row)!=3:
            rejected+=1
            continue
        order_id,price,quantity=(field.strip() for field in row)
        if (not order_id or order_id in seen or not re.fullmatch(r"[0-9]+",price)
                or not re.fullmatch(r"[0-9]+",quantity)):
            rejected+=1
            continue
        price,quantity=int(price),int(quantity)
        if quantity<=0:
            rejected+=1
            continue
        seen.add(order_id)
        total+=price*quantity
        accepted+=1
    return {"total_cents":total,"accepted":accepted,"rejected":rejected}


def unique_valid_ids(values):
    seen=set()
    for value in values:
        if not isinstance(value,str):
            continue
        value=value.strip()
        if not value or value in seen:
            continue
        seen.add(value)
        yield value


async def fetch_all(items, fetch, max_concurrency=3):
    if type(max_concurrency) is not int or max_concurrency<=0:
        raise ValueError("max_concurrency must be a positive integer")
    semaphore=asyncio.Semaphore(max_concurrency)
    async def limited(item):
        async with semaphore:
            return await fetch(item)
    tasks=[asyncio.create_task(limited(item)) for item in items]
    try:
        return await asyncio.gather(*tasks)
    except BaseException:
        for task in tasks:
            if not task.done():
                task.cancel()
        await asyncio.gather(*tasks,return_exceptions=True)
        raise


if __name__=="__main__":
    sys.exit(run_tests(sys.modules[__name__]))
