import { MessageCircle } from "lucide-react";

export default function WhatsAppButton() {
  // Replace with actual WhatsApp business number
  const whatsappNumber = "971501234567"; // Example UAE number
  const message = encodeURIComponent("Hello! I'm interested in learning more about Cortex41's AI solutions.");
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${message}`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 z-50 flex items-center justify-center w-14 h-14 bg-[#25D366] hover:bg-[#20BA5A] text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110"
      aria-label="Chat on WhatsApp"
    >
      <MessageCircle className="h-7 w-7" />
    </a>
  );
}

