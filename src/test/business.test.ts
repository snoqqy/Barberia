import { describe, expect, it } from "vitest";
import { whatsappLink } from "@/lib/business";

describe("whatsapp booking link", () => {
  it("opens the barbershop chat with the booking message ready", () => {
    const url = new URL(whatsappLink);
    expect(url.pathname).toBe("/5545988355865");
    expect(url.searchParams.get("text")).toBe("Olá, quero reservar um horário");
  });
});
