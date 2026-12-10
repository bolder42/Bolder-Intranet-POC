import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { I18nProvider } from "@/lib/i18n";
import { ProjectPerformance } from "./project-performance";

it("shows real project progress and participant workload with a project link", () => {
  render(
    <ProjectPerformance
      global={false}
      data={{
        projects: [
          {
            id: 1,
            name: "Apollo",
            deadline: null,
            status: "at_risk",
            total: 4,
            done: 1,
            doing: 2,
            overdue: 1,
            unassigned: 1,
            progress: 25,
            members: [{ id: 2, name: "Ada", assigned: 3, done: 1, overdue: 1 }],
          },
        ],
      }}
    />,
  );
  expect(screen.getByRole("link", { name: "Apollo" })).toHaveAttribute("href", "/app/projects/1");
  expect(screen.getByText("At risk")).toBeInTheDocument();
  expect(screen.getByRole("progressbar", { name: "Apollo completion" })).toHaveAttribute(
    "value",
    "25",
  );
  expect(screen.getByText(/25% complete/)).toHaveTextContent("1/4 tasks");
  expect(screen.getByText("Ada").closest("tr")).toHaveTextContent("Ada311");
  expect(screen.getByText("Deadline: Not set")).toBeInTheDocument();
});

it("renders the Portuguese performance labels and date fallback", () => {
  render(
    <I18nProvider locale="pt">
      <ProjectPerformance
        global={false}
        data={{
          projects: [
            {
              id: 1,
              name: "Apollo",
              deadline: null,
              status: "at_risk",
              total: 4,
              done: 1,
              doing: 2,
              overdue: 1,
              unassigned: 1,
              progress: 25,
              members: [{ id: 2, name: "Ada", assigned: 3, done: 1, overdue: 1 }],
            },
          ],
        }}
      />
    </I18nProvider>,
  );
  expect(screen.getByText("Em risco")).toBeInTheDocument();
  expect(screen.getByRole("progressbar", { name: "Conclusão de Apollo" })).toHaveAttribute(
    "value",
    "25",
  );
  expect(screen.getByText(/25% concluído/)).toHaveTextContent("1/4 tarefas");
  expect(screen.getByText("Prazo: Não definido")).toBeInTheDocument();
});
