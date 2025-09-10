// Basic app bootstrap and UI wiring
(function(){
  const csvInput = document.getElementById('csvInput');
  const btnFetch = document.getElementById('btnFetch');
  const featureColsEl = document.getElementById('featureCols');
  const labelColEl = document.getElementById('labelCol');
  const dataPreview = document.getElementById('dataPreview');
  const predictPreview = document.getElementById('predictPreview');
  const trainLog = document.getElementById('trainLog');
  const btnTrain = document.getElementById('btnTrain');
  const btnPredict = document.getElementById('btnPredict');
  const btnSave = document.getElementById('btnSave');
  const btnLoad = document.getElementById('btnLoad');
  const epochsEl = document.getElementById('epochs');
  const batchSizeEl = document.getElementById('batchSize');
  const learningRateEl = document.getElementById('learningRate');

  let rows = [];
  let model = null;
  let headers = [];

  function renderTable(records){
    if(!records || records.length === 0){
      dataPreview.innerHTML = '<em>No data loaded</em>';
      return;
    }
    const head = Object.keys(records[0]);
    const first50 = records.slice(0,50);
    let html = '<table><thead><tr>' + head.map(h=>`<th>${h}</th>`).join('') + '</tr></thead><tbody>';
    html += first50.map(r=>'<tr>' + head.map(h=>`<td>${r[h]}</td>`).join('') + '</tr>').join('');
    html += '</tbody></table>';
    dataPreview.innerHTML = html;
  }

  csvInput.addEventListener('change', async (e)=>{
    const file = e.target.files?.[0];
    if(!file) return;
    rows = await DataUtils.parseCsvFile(file);
    headers = rows.length ? Object.keys(rows[0]) : [];
    renderTable(rows);
    if(headers.length){
      featureColsEl.value ||= headers.filter(h=>h!=='pm25').slice(0,3).join(',');
      if(headers.includes('pm25')) labelColEl.value ||= 'pm25';
    }
  });

  btnFetch.addEventListener('click', async ()=>{
    try{
      const fresh = await OpenAQ.fetchRecentMeasurements({limit:500});
      rows = DataUtils.normalizeOpenAQ(fresh);
      headers = rows.length ? Object.keys(rows[0]) : [];
      renderTable(rows);
      if(headers.includes('pm25')) labelColEl.value = 'pm25';
      featureColsEl.value = headers.filter(h=>h!=='pm25' && typeof rows[0][h] === 'number').slice(0,3).join(',');
    }catch(err){
      alert('Failed to fetch OpenAQ data');
      console.error(err);
    }
  });

  btnTrain.addEventListener('click', async ()=>{
    if(rows.length === 0) return alert('Load data first');
    const featureCols = featureColsEl.value.split(',').map(s=>s.trim()).filter(Boolean);
    const labelCol = labelColEl.value.trim();
    if(featureCols.length === 0 || !labelCol) return alert('Set features and label');

    const {xs, ys, scaler} = DataUtils.buildTensors(rows, featureCols, labelCol);
    const learningRate = Number(learningRateEl.value) || 0.01;
    model = TFModel.buildDenseModel(xs.shape[1], learningRate);
    trainLog.textContent = '';
    await TFModel.train(model, xs, ys, {
      epochs: Number(epochsEl.value) || 30,
      batchSize: Number(batchSizeEl.value) || 32,
      onEpochEnd: (epoch, logs)=>{
        trainLog.textContent += `epoch ${epoch+1} loss=${logs.loss?.toFixed(5)} valLoss=${logs.val_loss?.toFixed(5)}\n`;
        trainLog.scrollTop = trainLog.scrollHeight;
      }
    });
    TFModel.attachScaler(model, scaler);
    xs.dispose(); ys.dispose();
    trainLog.textContent += 'Training complete.\n';
  });

  btnPredict.addEventListener('click', ()=>{
    if(!model) return alert('Train or load a model first');
    if(rows.length === 0) return alert('No data rows to select from');
    const idx = Math.floor(Math.random()*rows.length);
    const featureCols = featureColsEl.value.split(',').map(s=>s.trim()).filter(Boolean);
    const sample = rows[idx];
    const {input, unscaled} = DataUtils.prepareSingle(sample, featureCols, TFModel.getScaler(model));
    const pred = TFModel.predict(model, input);
    const val = pred.dataSync()[0];
    input.dispose(); pred.dispose();
    predictPreview.innerHTML = `<div><strong>Row ${idx}</strong></div><pre>${JSON.stringify(sample,null,2)}</pre><div><strong>Prediction:</strong> ${val.toFixed(3)}</div>`;
  });

  btnSave.addEventListener('click', async ()=>{
    if(!model) return alert('No model to save');
    await model.save('downloads://air-quality-model');
  });

  btnLoad.addEventListener('click', async ()=>{
    try{
      model = await tf.loadLayersModel('indexeddb://air-quality-model');
    }catch{
      model = await tf.loadLayersModel('localstorage://air-quality-model');
    }
    trainLog.textContent += 'Model loaded.\n';
  });
})();


