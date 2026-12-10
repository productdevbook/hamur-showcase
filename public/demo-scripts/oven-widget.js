// A tiny local script the scripts demo loads. It is the "third-party SDK": it appears on window when it has loaded.
(function () {
  var calls = 0
  window.ovenWidget = {
    bake: function (loaf) {
      calls += 1
      var answer = loaf + " baked (call " + calls + " of the widget)"
      window.dispatchEvent(new CustomEvent("oven-widget:call", { detail: answer }))
      return answer
    },
  }
})()
