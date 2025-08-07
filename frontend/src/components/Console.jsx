import React, { useState } from "react";

const Console = () => {
  const [command, setCommand] = useState("");
  const [output, setOutput] = useState([]);

  const handleExecute = () => {
    if (command.trim() === "") return;

    // Simule une exécution
    const fakeResult = `$ ${command}\nRésultat simulé pour : ${command}`;

    setOutput((prev) => [...prev, fakeResult]);
    setCommand("");
  };

  const handleClear = () => setOutput([]);

  const handleDownload = () => {
    const content = output.join("\n\n");
    const blob = new Blob([content], { type: "text/plain" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "console-logs.txt";
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col h-full">
      <h2 className="text-xl font-bold mb-4 text-blue-700 dark:text-sky-400">Console</h2>

      {/* Terminal output */}
      <div className="flex-1 bg-black text-green-400 font-mono text-sm p-4 rounded overflow-y-auto shadow-inner mb-4 max-h-[400px]">
        {output.length === 0 ? (
          <div className="text-gray-500">Aucun résultat pour le moment...</div>
        ) : (
          output.map((line, index) => (
            <pre key={index} className="whitespace-pre-wrap mb-2">{line}</pre>
          ))
        )}
      </div>

      {/* Command input */}
      <div className="flex mb-4 gap-2">
        <input
          type="text"
          placeholder="Entrer une commande Bash..."
          className="flex-1 px-4 py-2 border rounded dark:bg-gray-700 dark:text-white dark:border-gray-600"
          value={command}
          onChange={(e) => setCommand(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleExecute()}
        />
        <button
          onClick={handleExecute}
          className="bg-emerald-600 text-white px-4 py-2 rounded hover:bg-emerald-700"
        >
          Exécuter
        </button>
        <button
          onClick={handleClear}
          className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
        >
          Vider
        </button>
        <button
          onClick={handleDownload}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        >
          Télécharger
        </button>
      </div>
    </div>
  );
};

export default Console;
