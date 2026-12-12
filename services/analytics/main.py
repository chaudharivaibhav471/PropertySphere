from math import radians, sin, cos, sqrt, atan2
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from typing import List
app=FastAPI(title='PropertySphere Analytics & Geo Search',version='1.0.0')
class PropertyMetric(BaseModel):
    monthly_rent:float=Field(ge=0); occupied:bool=False; maintenance_cost:float=Field(default=0,ge=0); market_value:float=Field(default=0,ge=0); arrears:float=Field(default=0,ge=0)
class Portfolio(BaseModel): units:List[PropertyMetric]
class GeoProperty(BaseModel): id:str; name:str; latitude:float=Field(ge=-90,le=90); longitude:float=Field(ge=-180,le=180); city:str=''
class GeoSearch(BaseModel): latitude:float=Field(ge=-90,le=90); longitude:float=Field(ge=-180,le=180); radius_km:float=Field(default=10,gt=0,le=500); properties:List[GeoProperty]
def distance_km(lat1,lon1,lat2,lon2):
    r=6371.0; dlat=radians(lat2-lat1); dlon=radians(lon2-lon1)
    a=sin(dlat/2)**2+cos(radians(lat1))*cos(radians(lat2))*sin(dlon/2)**2
    return 2*r*atan2(sqrt(a),sqrt(1-a))
@app.get('/health')
def health(): return {'status':'ok','service':'propertysphere-analytics'}
@app.post('/analytics/portfolio')
def portfolio(data:Portfolio):
    n=len(data.units)
    if not n: raise HTTPException(400,'At least one unit is required.')
    occupied=sum(1 for x in data.units if x.occupied)
    gross=sum(x.monthly_rent for x in data.units)*12
    value=sum(x.market_value for x in data.units)
    return {'unit_count':n,'occupied_units':occupied,'occupancy_rate_percent':round(occupied/n*100,2),'annualized_gross_rent':round(gross,2),'annual_rental_yield_percent':round(gross/value*100,2) if value else None,'total_arrears':round(sum(x.arrears for x in data.units),2),'annual_maintenance_cost':round(sum(x.maintenance_cost for x in data.units),2)}
@app.post('/search/nearby')
def nearby(data:GeoSearch):
    found=[]
    for p in data.properties:
        d=distance_km(data.latitude,data.longitude,p.latitude,p.longitude)
        if d<=data.radius_km: found.append({'id':p.id,'name':p.name,'city':p.city,'distance_km':round(d,2)})
    return {'data':sorted(found,key=lambda x:x['distance_km']),'radius_km':data.radius_km}
