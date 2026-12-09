import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

import Home from "@/app/page";

test("홈 화면은 서비스 제목과 URL 입력칸을 보여준다", () => {
  render(<Home />);

  expect(
    screen.getByRole("heading", { level: 1, name: /Markdown으로 바꿔/ })
  ).toBeInTheDocument();
  expect(
    screen.getByRole("textbox", { name: "웹 페이지 URL" })
  ).toBeInTheDocument();
});
