"""Short fictional exercises with deterministic answers. No user code execution."""
import json
ITEMS=[
('JSON','An order ID is a string so leading zeros survive. A quantity is a number.',
 'Write one JSON object with id equal to the string 0007 and qty equal to the number zero.',
 {"id":"0007","qty":0}, 'Use double quotes for keys and strings. Leave the quantity unquoted.'),
('API','A request asks for data. A response carries the result. Here the result has a nested object.',
 'A fictional GET /orders/0007 returns {"order":{"id":"0007","paid":false}}. What is the JSON value of order.paid?',
 False,'JSON booleans use lowercase. Do not wrap a boolean in quotes.'),
('Python','A list comprehension can filter before returning a new list.',
 'rows = [{"qty": 0}, {"qty": 3}, {"qty": 1}]\nWhat does [r["qty"] for r in rows if r["qty"] > 0] return?',
 [3,1],'Keep the quantities above zero, in their original order.'),
('JavaScript','The ?? operator uses its fallback only for null or undefined.',
 'What JSON array does [0, null, 3].map(q => q ?? 1) produce?',
 [0,1,3],'Zero is a real value. Only null needs the fallback here.'),
('Shopify Liquid','A theme uses Liquid to render values. The escape filter makes special characters safe as HTML text.',
 'With product.title set to Bags & Hats, what literal HTML source does {{ product.title | escape }} output? Type the text without quotes.',
 'Bags &amp; Hats','The ampersand becomes the HTML entity &amp; in the source.'),
('Automation','A webhook may be delivered twice. To count unique events, compare event IDs, not order IDs.',
 'Order 0007 has deliveries with event IDs a, a, b. How many distinct events should reach review?',
 2,'Keep the first occurrence of each different event ID.')]
def parse_object(pairs):
    obj=dict(pairs)
    if len(obj)!=len(pairs): raise ValueError('duplicate key')
    return obj
def correct(line,expected):
    if isinstance(expected,str): return line.strip()==expected
    try: value=json.loads(line,object_pairs_hook=parse_object)
    except ValueError: return False
    return json.dumps(value,sort_keys=True)==json.dumps(expected,sort_keys=True)
def practice(start=''):
    first=int(start or '1')
    if not 1<=first<=len(ITEMS): raise ValueError('Choose exercise 1 to 6')
    print('Use JSON answers unless instructed. Type hint, show or quit. No answers are stored.')
    for i,(topic,concept,q,answer,hint) in enumerate(ITEMS[first-1:],first):
        print(f'\n{i}/{len(ITEMS)}  {topic}\n{concept}\n{q}')
        while True:
            try: line=input('answer > ').strip()
            except EOFError: return
            if line.lower() in ('quit','exit'):
                print(f'Resume with local-ai practice {i}')
                return
            if line.lower()=='hint': print(hint);continue
            if line.lower()=='show':
                print('Example:',answer if isinstance(answer,str) else json.dumps(answer))
                break
            if correct(line,answer):
                print('Correct.');break
            print('Try again.',hint)
    print('Practice complete. Try changing one input and predicting the result.')
