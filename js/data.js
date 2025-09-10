// Data utilities for CSV parsing and feature preparation
const DataUtils = (()=>{
  function parseCsvFile(file){
    return new Promise((resolve,reject)=>{
      Papa.parse(file,{
        header:true,
        dynamicTyping:true,
        skipEmptyLines:true,
        complete: res=>resolve(res.data),
        error: err=>reject(err)
      });
    });
  }

  function normalizeOpenAQ(items){
    // Expect items as from OpenAQ v2 measurements endpoint (simplified mapping)
    // We'll map pm25/pm10/temperature/humidity if present
    return items.map(it=>({
      pm25: it.pm25 ?? it.pm_25 ?? it.value_pm25 ?? null,
      pm10: it.pm10 ?? it.pm_10 ?? it.value_pm10 ?? null,
      temperature: it.temperature ?? it.temp ?? null,
      humidity: it.humidity ?? null,
      latitude: it.latitude ?? it.coordinates?.latitude ?? null,
      longitude: it.longitude ?? it.coordinates?.longitude ?? null,
      timestamp: it.date ?? it.date_utc ?? it.datetime ?? null
    })).filter(r=>Object.values(r).some(v=>v!==null && v!==undefined));
  }

  function buildTensors(rows, featureCols, labelCol){
    const clean = rows.filter(r=> featureCols.every(c=>isFinite(Number(r[c]))) && isFinite(Number(r[labelCol])) );
    const xsRaw = clean.map(r=> featureCols.map(c=> Number(r[c]) ));
    const ysRaw = clean.map(r=> [Number(r[labelCol])] );

    const scaler = createStandardScaler(xsRaw);
    const xsScaled = xsRaw.map(v=> scaleVector(v, scaler));

    const xs = tf.tensor2d(xsScaled);
    const ys = tf.tensor2d(ysRaw);
    return {xs, ys, scaler};
  }

  function prepareSingle(sample, featureCols, scaler){
    const inputRaw = featureCols.map(c=> Number(sample[c]) );
    const inputScaled = scaler ? scaleVector(inputRaw, scaler) : inputRaw;
    return {input: tf.tensor2d([inputScaled]), unscaled: inputRaw};
  }

  function createStandardScaler(vectors){
    const dims = vectors[0]?.length || 0;
    const mean = Array(dims).fill(0);
    const std = Array(dims).fill(0);
    for(const v of vectors){
      for(let i=0;i<dims;i++) mean[i]+=v[i];
    }
    for(let i=0;i<dims;i++) mean[i]/=vectors.length;
    for(const v of vectors){
      for(let i=0;i<dims;i++) std[i]+=Math.pow(v[i]-mean[i],2);
    }
    for(let i=0;i<dims;i++) std[i]=Math.sqrt(std[i]/vectors.length)||1;
    return {mean, std};
  }

  function scaleVector(vector, scaler){
    return vector.map((x,i)=>(x - scaler.mean[i]) / scaler.std[i]);
  }

  return { parseCsvFile, normalizeOpenAQ, buildTensors, prepareSingle };
})();


