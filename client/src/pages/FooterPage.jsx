export default function FooterNotice() {
  return (
    <footer className="text-center text-gray-600 text-sm py-3 bg-gray-50 border-t fixed bottom-0 w-full">
      © {new Date().getFullYear()} e-Tender System | Available 24/7 | Scheduled
      Maintenance: Sunday 2:00 AM – 3:00 AM
    </footer>
  );
}
