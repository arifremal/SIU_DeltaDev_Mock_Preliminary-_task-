export default function Home() {
  return (
    <main
      style={{
        fontFamily: "system-ui, sans-serif",
        padding: "48px",
        maxWidth: 640,
        margin: "0 auto",
        lineHeight: 1.6,
      }}
    >
      <h1 style={{ marginBottom: 8 }}>QueueStorm Ticket Sorter</h1>
      <p style={{ color: "#555" }}>Service is running. Available endpoints:</p>
      <ul>
        <li>
          <code>GET /health</code> — health check
        </li>
        <li>
          <code>POST /sort-ticket</code> — classify one CRM ticket
        </li>
      </ul>
      <p style={{ color: "#888", fontSize: 14 }}>
        SUST CSE Carnival 2026 · Codex Community Hackathon · Mock Preliminary
      </p>
    </main>
  );
}
