// A stand-in for an advertising script, gated by the "marketing" consent category.
(function () {
  window.demoMarketing = {
    show: function () {
      window.dispatchEvent(new CustomEvent("demo-script:event", { detail: "marketing: banner shown" }))
    },
  }
  window.dispatchEvent(new CustomEvent("demo-script:event", { detail: "marketing.js ran" }))
})()
