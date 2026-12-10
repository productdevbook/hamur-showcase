// A stand-in for an analytics script: it only writes to the page, it sends nothing anywhere.
(function () {
  window.demoAnalytics = {
    track: function (name) {
      window.dispatchEvent(new CustomEvent("demo-script:event", { detail: "analytics: " + name }))
    },
  }
  window.dispatchEvent(new CustomEvent("demo-script:event", { detail: "analytics.js ran" }))
})()
