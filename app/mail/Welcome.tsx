export default function Welcome(props: { name: string }) {
  return (
    <div style={{ fontFamily: "system-ui, sans-serif", padding: "24px", maxWidth: "480px" }}>
      <h1 style={{ fontSize: "20px", margin: "0 0 12px" }}>Welcome, {props.name}</h1>
      <p style={{ fontSize: "14px", lineHeight: "22px", color: "#444", margin: "0 0 16px" }}>
        Your Hamur Showcase account is ready. This mail was rendered from a React component on the server.
      </p>
      <p style={{ margin: 0 }}>
        <a href="/features/mail" style={{ color: "#111", fontWeight: 600 }}>Open the showcase</a>
      </p>
    </div>
  )
}
