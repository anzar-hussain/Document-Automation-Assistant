let lastSummary = "";

async function generateSummary() {
    const prompt = document.getElementById("prompt").value.trim();
    const output = document.getElementById("output");
    const downloadBtn = document.getElementById("downloadBtn");

    if (!prompt) {
        output.textContent = "Please enter a question.";
        return;
    }

    output.textContent = "Generating summary...";
    downloadBtn.disabled = true;

    try {
        const res = await fetch(
            `http://127.0.0.1:8000/summary/generate?prompt=${encodeURIComponent(prompt)}`,
            { method: "POST" }
        );

        const data = await res.json();

        // ✅ ONLY show the actual generated result
        lastSummary = data.preview;
        output.textContent = lastSummary;

        downloadBtn.disabled = false;

    } catch (err) {
        output.textContent = "ERROR generating summary.";
        console.error(err);
    }
}

function downloadSummary() {
    if (!lastSummary) return;

    const blob = new Blob([lastSummary], { type: "text/plain" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "summary.txt";
    a.click();

    URL.revokeObjectURL(url);
}