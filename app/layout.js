export const metadata = {
  title: "QueueStorm Ticket Sorter",
  description: "CRM ticket classification API",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
