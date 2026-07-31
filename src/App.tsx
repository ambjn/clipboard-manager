import { useState } from "react";
import reactLogo from "./assets/react.svg";
import { invoke } from "@tauri-apps/api/core";

function App() {
  const [greetMsg, setGreetMsg] = useState("");
  const [name, setName] = useState("");

  async function greet() {
    // Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
    setGreetMsg(await invoke("greet", { name }));
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-6 text-center text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <h1 className="text-4xl font-bold tracking-tight">Welcome to Tauri + React</h1>

      <div className="mt-8 flex items-center justify-center gap-4">
        <a href="https://vite.dev" target="_blank">
          <img src="/vite.svg" className="h-20 p-3 transition hover:drop-shadow-[0_0_1.5rem_#747bff]" alt="Vite logo" />
        </a>
        <a href="https://tauri.app" target="_blank">
          <img src="/tauri.svg" className="h-20 p-3 transition hover:drop-shadow-[0_0_1.5rem_#24c8db]" alt="Tauri logo" />
        </a>
        <a href="https://react.dev" target="_blank">
          <img src={reactLogo} className="h-20 p-3 transition hover:drop-shadow-[0_0_1.5rem_#61dafb]" alt="React logo" />
        </a>
      </div>
      <p className="mt-5 text-slate-600 dark:text-slate-400">Click on the Tauri, Vite, and React logos to learn more.</p>

      <form
        className="mt-6 flex w-full max-w-md gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          greet();
        }}
      >
        <input
          className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-4 py-2.5 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 dark:border-slate-700 dark:bg-slate-900"
          onChange={(e) => setName(e.currentTarget.value)}
          placeholder="Enter a name..."
        />
        <button className="cursor-pointer rounded-lg bg-cyan-600 px-5 py-2.5 font-semibold text-white shadow-sm transition hover:bg-cyan-500 active:bg-cyan-700" type="submit">Greet</button>
      </form>
      <p className="mt-4 min-h-6 text-cyan-700 dark:text-cyan-400">{greetMsg}</p>
    </main>
  );
}

export default App;
