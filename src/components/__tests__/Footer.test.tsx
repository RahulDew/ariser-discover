import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import Footer from "../Footer";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to, ...rest }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { to?: string }) => (
    <a href={typeof to === "string" ? to : "#"} {...rest}>
      {children}
    </a>
  ),
}));

describe("Footer", () => {
  it("renders attribution and Help link without duplicate Customize Theme button", () => {
    render(<Footer />);
    expect(screen.getByRole("link", { name: /Rahul Dewangan/i })).toHaveAttribute(
      "href",
      "https://github.com/RahulDew"
    );
    expect(screen.getByRole("link", { name: /Help/i })).toHaveAttribute("href", "/help");
    expect(screen.getByRole("link", { name: /Tour/i })).toHaveAttribute("href", "/get-started");
    expect(screen.queryByRole("link", { name: /Customize Theme/i })).not.toBeInTheDocument();
  });
});
