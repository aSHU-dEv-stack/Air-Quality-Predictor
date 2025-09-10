// TensorFlow.js model helpers
const TFModel = (()=>{
  function buildDenseModel(numFeatures, learningRate){
    const model = tf.sequential();
    model.add(tf.layers.dense({units:32, activation:'relu', inputShape:[numFeatures]}));
    model.add(tf.layers.dense({units:16, activation:'relu'}));
    model.add(tf.layers.dense({units:1}));
    model.compile({optimizer: tf.train.adam(learningRate||0.01), loss:'meanSquaredError', metrics:['mse']});
    return model;
  }

  async function train(model, xs, ys, {epochs=30, batchSize=32, onEpochEnd}={}){
    return model.fit(xs, ys, {epochs, batchSize, shuffle:true, validationSplit:0.1, callbacks: {onEpochEnd}});
  }

  function predict(model, input){
    return model.predict(input);
  }

  function attachScaler(model, scaler){
    // store scaler on model for later use
    model.scaler = scaler;
  }
  function getScaler(model){
    return model?.scaler || null;
  }

  return { buildDenseModel, train, predict, attachScaler, getScaler };
})();


