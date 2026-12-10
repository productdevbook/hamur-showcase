export default function Notice(props: { title: string; body: string }) {
  return (
    <div style={{ fontFamily: "system-ui, sans-serif", padding: "24px", maxWidth: "480px" }}>
      <h1 style={{ fontSize: "18px", margin: "0 0 8px" }}>{props.title}</h1>
      <p style={{ fontSize: "14px", lineHeight: "22px", color: "#444", margin: "0 0 16px" }}>{props.body}</p>
      <p style={{ margin: 0 }}>
        <a href="/features/notifications" style={{ color: "#111", fontWeight: 600 }}>Open your inbox</a>
      </p>
    </div>
  )
}
