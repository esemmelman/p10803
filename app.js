const get = selector => document.querySelector(selector);
const synth = window.speechSynthesis;
const hint = get("#hint");
const sentence = get("#sentence");
const bar = get("progress");
bar.max = examples.length;
get("#count").textContent = examples.length + " sentences";
let index = 0;
const player = new Audio();
let english;
let timer;
let current;

function speak(text, lang) {
  clearTimeout(timer);
  player.pause();
  if (!synth) {
    hint.textContent = "Speech is unavailable in this browser.";
    return;
  }
  synth.cancel();
  const speech = new SpeechSynthesisUtterance(text);
  current = speech;
  speech.lang = lang;
  speech.rate = 0.86;
  const voices = synth.getVoices();
  speech.voice = voices.find(v => v.lang === lang) ||
    voices.find(v => v.lang.startsWith(lang.slice(0,2))) || null;
  speech.onerror = event => {
    if (speech === current && !["canceled","interrupted"].includes(event.error))
      hint.textContent = "Audio unavailable. Check your device’s " +
        (lang === "es-ES" ? "Spanish" : "English") + " voices.";
  };
  synth.speak(speech);
}

function replay() {
  get("output").textContent = "";
  clearTimeout(timer);
  current = null;
  synth?.cancel();
  player.currentTime = 0;
  player.play().catch(error => {
    if (error.name !== "AbortError") hint.textContent = "Spanish audio unavailable. Try replaying it.";
  });
}

function show(i) {
  index = i;
  const [es,en,translation] = examples[i].split("/");
  english = translation;
  player.src = "audio/" + i + ".mp3";
  const meanings = en.split("|");
  sentence.replaceChildren();
  es.slice(0,-1).split("|").forEach((part,j) => {
    const word = document.createElement("button");
    word.textContent = part.replace("*","");
    if (part.startsWith("*")) word.className = "target";
    function translate() {
      get("output").textContent = meanings[j];
      speak(meanings[j],"en-US");
    }
    word.onpointerenter = e => {
      if (e.pointerType === "mouse") timer = setTimeout(translate,200);
    };
    word.onpointerleave = () => clearTimeout(timer);
    word.onfocus = () => { if (word.matches(":focus-visible")) translate(); };
    word.onclick = translate;
    if (j) sentence.append(" ");
    sentence.append(word);
  });
  sentence.append(".");
  bar.value = i + 1;
  get("#count").textContent = (i+1) + " / " + examples.length;
  get("#prev").disabled = i === 0;
  get("#next").textContent = i === examples.length-1 ? "Restart" : "Next →";
  replay();
}

get("#start").onclick = () => {
  get("#intro").hidden = true;
  get("#lesson").hidden = get("nav").hidden = hint.hidden = false;
  show(0);
};
get("#play").onclick = replay;
get("#english").onclick = () => {
  get("output").textContent = "";
  speak(english, "en-US");
};
get("#prev").onclick = () => show(index-1);
get("#next").onclick = () => show((index+1)%examples.length);
window.onkeydown = e => {
  if (hint.hidden || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key === "ArrowRight") get("#next").click();
  if (e.key === "ArrowLeft") get("#prev").click();
};
window.onpagehide = () => { player.pause(); synth?.cancel(); };
