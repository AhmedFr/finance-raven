import { describe, expect, it } from "vitest";
import { emailMessage } from "./emailMessage";
import { sampleAlert } from "./notifications.fixtures";

describe("emailMessage", () => {
  const a = sampleAlert({ key: "a", title: "Titre A", url: "/impots" });
  const b = sampleAlert({ key: "b", title: "Titre B", url: "/caisses" });

  it("uses the alert title as subject for one alert", () => {
    expect(emailMessage([a], "https://fr.example.org").subject).toBe("Titre A");
  });

  it("counts the alerts in the subject for a batch", () => {
    expect(emailMessage([a, b], "https://fr.example.org").subject).toBe("2 alertes finance-raven");
  });

  it("writes absolute links in text and html", () => {
    const m = emailMessage([a, b], "https://fr.example.org/");
    expect(m.text).toContain("https://fr.example.org/impots");
    expect(m.text).toContain("https://fr.example.org/caisses");
    expect(m.html).toContain('href="https://fr.example.org/impots"');
  });

  it("escapes html in titles and bodies", () => {
    const m = emailMessage([sampleAlert({ title: "<b>Tom & Jerry</b>", body: '"x" <script>' })], "https://x.org");
    expect(m.html).not.toContain("<b>");
    expect(m.html).not.toContain("<script>");
    expect(m.html).toContain("&lt;b&gt;Tom &amp; Jerry&lt;/b&gt;");
    expect(m.html).toContain("&quot;x&quot;");
    expect(m.text).toContain("<b>Tom & Jerry</b>");
  });
});
