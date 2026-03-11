function textToSpeech(text: string): void {

  const speech = new SpeechSynthesisUtterance(text);
  speech.lang = "fr-FR";
  speech.rate = 1; // vitesse
  speech.pitch = 1; // tonalité

  speechSynthesis.speak(speech);
}

export {textToSpeech};