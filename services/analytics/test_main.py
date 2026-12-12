from fastapi.testclient import TestClient
from main import app
client=TestClient(app)
def test_health(): assert client.get('/health').json()['status']=='ok'
def test_portfolio_metrics():
    r=client.post('/analytics/portfolio',json={'units':[{'monthly_rent':10000,'occupied':True,'market_value':1000000,'arrears':500},{'monthly_rent':12000,'occupied':False,'market_value':1000000}]})
    assert r.status_code==200 and r.json()['occupancy_rate_percent']==50
    assert r.json()['annual_rental_yield_percent']==13.2

def test_portfolio_rejects_empty(): assert client.post('/analytics/portfolio',json={'units':[]}).status_code==400
def test_nearby_search():
    r=client.post('/search/nearby',json={'latitude':18.56,'longitude':73.78,'radius_km':20,'properties':[{'id':'1','name':'A','latitude':18.56,'longitude':73.78,'city':'Pune'}]})
    assert r.status_code==200 and len(r.json()['data'])==1
