import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import DocumentsScreen from "@/screens/Documents";

vi.mock("@/api/client", () => ({
  api: { GET: vi.fn(), POST: vi.fn() },
}));

import { api } from "@/api/client";

const mockedGet = api.GET as unknown as ReturnType<typeof vi.fn>;
const mockedPost = api.POST as unknown as ReturnType<typeof vi.fn>;

function makeFile(name: string, content = "hello world") {
  return new File([content], name, { type: "text/plain" });
}

beforeEach(() => {
  mockedGet.mockReset();
  mockedPost.mockReset();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Documents", () => {
  it("[AC-009] shows the empty state when the corpus has no documents yet", async () => {
    mockedGet.mockResolvedValueOnce({ data: { documents: [] }, error: undefined });

    render(<DocumentsScreen />);

    await waitFor(() =>
      expect(
        screen.getByText("No documents yet. Upload one above to get started."),
      ).toBeInTheDocument(),
    );
  });

  it("[AC-009] shows an error with a retry when the list fails to load", async () => {
    mockedGet.mockResolvedValueOnce({ data: undefined, error: { detail: "boom" } });

    render(<DocumentsScreen />);

    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent("The document list did not load."),
    );
    expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
  });

  it("[AC-009] an uploaded file is stored, queued for indexing and appears in the document list", async () => {
    mockedGet.mockResolvedValueOnce({ data: { documents: [] }, error: undefined });
    mockedPost.mockResolvedValueOnce({
      data: {
        id: crypto.randomUUID(),
        fileName: "sop-114.pdf",
        format: "pdf",
        status: "processing",
        uploadedAt: "2026-12-11T09:00:00Z",
      },
      error: undefined,
    });

    render(<DocumentsScreen />);
    await waitFor(() =>
      expect(
        screen.getByText("No documents yet. Upload one above to get started."),
      ).toBeInTheDocument(),
    );

    const user = userEvent.setup();
    const input = screen.getByLabelText("Upload a document");
    await user.upload(input, makeFile("sop-114.pdf"));

    await waitFor(() => expect(screen.getByText("sop-114.pdf")).toBeInTheDocument());
    expect(screen.getByText("PDF")).toBeInTheDocument();
    expect(screen.getByText("Queued for indexing")).toBeInTheDocument();
    expect(mockedPost).toHaveBeenCalledWith(
      "/documents",
      expect.objectContaining({ body: expect.any(FormData) }),
    );
  });

  it("[AC-010] rejects an unsupported file and names the supported formats", async () => {
    mockedGet.mockResolvedValueOnce({ data: { documents: [] }, error: undefined });
    mockedPost.mockResolvedValueOnce({
      data: undefined,
      error: {
        detail: "Unsupported file format. Supported formats: PDF, Word, plain text, Markdown.",
      },
    });

    render(<DocumentsScreen />);
    await waitFor(() =>
      expect(
        screen.getByText("No documents yet. Upload one above to get started."),
      ).toBeInTheDocument(),
    );

    const user = userEvent.setup();
    const input = screen.getByLabelText("Upload a document");
    await user.upload(input, makeFile("evil.exe"));

    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent(
        "Unsupported file format. Supported formats: PDF, Word, plain text, Markdown.",
      ),
    );
    expect(screen.queryByText("evil.exe")).not.toBeInTheDocument();
  });

  it("[AC-012] shows each document's current indexing status in the document list", async () => {
    mockedGet.mockResolvedValueOnce({
      data: {
        documents: [
          {
            id: crypto.randomUUID(),
            fileName: "processing-doc.pdf",
            format: "pdf",
            status: "processing",
            uploadedAt: "2026-12-11T09:00:00Z",
          },
          {
            id: crypto.randomUUID(),
            fileName: "indexed-doc.pdf",
            format: "pdf",
            status: "indexed",
            uploadedAt: "2026-12-11T09:01:00Z",
          },
          {
            id: crypto.randomUUID(),
            fileName: "failed-doc.pdf",
            format: "pdf",
            status: "failed",
            uploadedAt: "2026-12-11T09:02:00Z",
          },
        ],
      },
      error: undefined,
    });

    render(<DocumentsScreen />);

    await waitFor(() => expect(screen.getByText("processing-doc.pdf")).toBeInTheDocument());
    expect(screen.getByText("indexed-doc.pdf")).toBeInTheDocument();
    expect(screen.getByText("failed-doc.pdf")).toBeInTheDocument();

    expect(screen.getByText("Queued for indexing")).toBeInTheDocument();
    expect(screen.getByText("Indexed")).toBeInTheDocument();
    expect(screen.getByText("Failed")).toBeInTheDocument();
  });

  it("[AC-011] a document shows as indexed once indexing completes", async () => {
    mockedGet.mockResolvedValueOnce({
      data: {
        documents: [
          {
            id: crypto.randomUUID(),
            fileName: "sop-114.pdf",
            format: "pdf",
            status: "indexed",
            uploadedAt: "2026-12-11T09:00:00Z",
          },
        ],
      },
      error: undefined,
    });

    render(<DocumentsScreen />);

    await waitFor(() => expect(screen.getByText("sop-114.pdf")).toBeInTheDocument());
    expect(screen.getByText("Indexed")).toBeInTheDocument();
    expect(screen.queryByText("Queued for indexing")).not.toBeInTheDocument();
    expect(screen.queryByText("Failed")).not.toBeInTheDocument();
  });
});
