import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Book, Compass, Map, Sun, ChevronRight, RefreshCw, Check, X, Brain, Info, Lock, PlayCircle, Trophy, PlusCircle, Edit3, ArrowRight, Save, Sparkles, MessageCircle, Send, Loader, Grid, AlertCircle, Feather, Flame, Award, Zap, TrendingUp, Calendar } from 'lucide-react';

// --- GEMINI API HELPER ---
const callGemini = async (prompt) => {
  const apiKey = "AIzaSyC_iXzrWMfvXSyXqPA3lRwnhGmtMnFbTPE"; // El entorno inyectará la clave automáticamente
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      }
    );
    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || "Error";
  } catch (error) {
    console.error("Error calling Gemini:", error);
    return "Error";
  }
};

// --- DATA STRUCTURES (AHORA EN CIRÍLICO) ---

const SEMESTERS = [
  {
    id: 1,
    title: "Semestre 1: Rompiendo el Hielo (A0-A1)",
    desc: "Dejar de ver el cirílico como dibujos.",
    stages: [
      {
        id: 1,
        title: "Etapa 1: Alfabeto y Básicos",
        topics: [
          { title: "Alfabeto Cirílico", content: "El alfabeto ruso tiene 33 letras. Algunas se parecen al latín (A, K, M, O, T), otras son falsos amigos (В=V, Н=N, Р=R, С=S, Х=J, У=U) y otras son nuevas (Б, Г, Д, З, Л, П, Ф, Э).", questionBank: [
            { q: "¿Qué letra suena como 'V'?", options: ["Б", "В", "Р"], a: "В" },
            { q: "¿Qué letra suena como 'R'?", options: ["Я", "Р", "П"], a: "Р" },
            { q: "¿Qué letra suena como 'S'?", options: ["С", "К", "З"], a: "С" }
          ]},
          { title: "Fonética: Reducción", content: "La 'O' átona se pronuncia como una 'A' breve. Ejemplo: 'Молоко' (leche) suena 'Malako' porque el acento está en la última O.", questionBank: [
            { q: "Si el acento está en la última 'o' de 'Хорошо', ¿cómo suena?", options: ["Joroshó", "Jarashó", "Jorashó"], a: "Jarashó" }
          ]},
          { title: "Género y Pronombres", content: "Masculino termina en consonante. Femenino en -а/-я. Neutro en -о/-е. Pronombres: Я (yo), Ты (tú), Он (él).", questionBank: [
            { q: "¿Qué género es 'Лампа' (Lámpara)?", options: ["Masculino", "Femenino", "Neutro"], a: "Femenino" },
            { q: "¿Qué género es 'Стол' (Mesa)?", options: ["Masculino", "Femenino", "Neutro"], a: "Masculino" }
          ]}
        ]
      },
      {
        id: 2,
        title: "Etapa 2: Nominativo y Preposicional",
        topics: [
          { title: "Caso Nominativo", content: "Es la forma del diccionario. El sujeto de la frase. 'Esto es un gato' (Это кот).", questionBank: [
             { q: "Traduce: 'Esto es una casa'", options: ["Это дом", "Это дома", "В доме"], a: "Это дом" }
          ]},
          { title: "Caso Preposicional", content: "Responde a '¿Dónde?'. Se usa con 'В' (en) o 'На' (en/sobre). Masculinos añaden 'е'.", questionBank: [
             { q: "¿Cómo dices 'En Moscú' (Москва)?", options: ["В Москва", "В Москве", "В Москву"], a: "В Москве" }
          ]}
        ]
      },
      {
        id: 3,
        title: "Etapa 3: Acusativo y Pasado",
        topics: [
          { title: "Caso Acusativo", content: "Objeto directo. Para inanimados masculinos, es igual al nominativo. Femeninos: 'а' cambia a 'у'.", questionBank: [
            { q: "Veo una lámpara (Лампа)", options: ["Я вижу лампу", "Я вижу лампа", "Я вижу лампе"], a: "Я вижу лампу" }
          ]},
          { title: "Tiempo Pasado", content: "Muy fácil. Masculino: +л. Femenino: +ла. Neutro: +ло. Plural: +ли.", questionBank: [
            { q: "Ella trabajó (Работать)", options: ["Она работал", "Она работала", "Она работали"], a: "Она работала" }
          ]}
        ]
      }
    ]
  },
  {
    id: 2,
    title: "Semestre 2: La Lógica Rusa (A1-A2)",
    desc: "Lógica gramatical profunda.",
    stages: [
      { id: 4, title: "Etapa 4: Genitivo y Dativo", topics: [{ title: "Genitivo", content: "Posesión y negación. 'Нет' (no hay) siempre pide genitivo.", questionBank: [{q: "No hay agua (Вода)", options: ["Нет воды", "Нет вода", "Нет воду"], a: "Нет воды"}] }] },
      { id: 5, title: "Etapa 5: Instrumental y Aspecto", topics: [{ title: "Instrumental", content: "Con qué o con quién. Terminación 'ом'/'ой'.", questionBank: [{q: "Con leche (Молоко)", options: ["С молоком", "С молока", "С молоку"], a: "С молоком"}] }] },
      { id: 6, title: "Etapa 6: Futuro y Números", topics: [{ title: "Números 0-100", content: "1 casa (Nominativo), 2-4 casas (Genitivo Singular), 5+ casas (Genitivo Plural).", questionBank: [{q: "5 gatos", options: ["Пять котов", "Пять кот", "Пять кота"], a: "Пять котов"}] }] }
    ]
  },
  {
    id: 3,
    title: "Semestre 3: Movimiento y Matices (A2-B1)",
    desc: "Moverse física y gramaticalmente.",
    stages: [
      { id: 7, title: "Etapa 7: Verbos de Movimiento I", topics: [{ title: "Ir a pie vs Transporte", content: "Идти (pie ahora) vs Ходить (pie hábito). Ехать (transporte ahora).", questionBank: [{q: "Voy al trabajo (ahora, a pie)", options: ["Я иду", "Я хожу", "Я еду"], a: "Я иду"}] }] },
      { id: 8, title: "Etapa 8: Prefijos y Imperativo", topics: [{ title: "Prefijos de Movimiento", content: "В- (entrar), Вы- (salir), При- (llegar), У- (irse).", questionBank: [{q: "Entrar en la casa", options: ["Войти в дом", "Выйти из дома", "Уйти в дом"], a: "Войти en la casa"}] }] },
      { id: 9, title: "Etapa 9: Condicional y Subjuntivo", topics: [{ title: "Partícula 'Бы'", content: "Se usa para situaciones hipotéticas. Verbo en pasado + бы.", questionBank: [{q: "Yo compraría", options: ["Я купил бы", "Я купил", "Я буду купить"], a: "Я купил бы"}] }] }
    ]
  },
  {
    id: 4,
    title: "Semestre 4: Hacia la Independencia (B1)",
    desc: "Consolidación y medios nativos.",
    stages: [
      { id: 10, title: "Etapa 10: Participios y Gerundios", topics: [{ title: "Gerundios", content: "Acciones simultáneas. Leyendo, comió.", questionBank: [{q: "Leyendo (Читать)", options: ["Читая", "Читав", "Читающий"], a: "Читая"}] }] },
      { id: 11, title: "Etapa 11: Sintaxis Compleja", topics: [{ title: "Voz Pasiva", content: "El objeto recibe la acción. Se usa mucho con verbos reflexivos (-ся).", questionBank: [{q: "La casa se construye", options: ["Дом строится", "Дом строят", "Дом строил"], a: "Дом строится"}] }] },
      { id: 12, title: "Etapa 12: Maestría B1", topics: [{ title: "Repaso Intensivo", content: "Narración fluida mezclando aspectos verbales.", questionBank: [{q: "Selecciona la frase correcta en aspecto perfecto", options: ["Я прочитал книгу (leí el libro completo)", "Я читал книгу (estaba leyendo)", "Я буду читать"], a: "Я прочитал книгу (leí el libro completo)"}] }] }
    ]
  }
];

const VOCAB_DATA = [
  { id: 1, ru: "Привет", es: "Hola", stage: 1 },
  { id: 2, ru: "Как дела?", es: "¿Cómo estás?", stage: 1 },
  { id: 3, ru: "Спасибо", es: "Gracias", stage: 1 },
  { id: 4, ru: "Дом", es: "Casa", stage: 2 },
  { id: 5, ru: "Работа", es: "Trabajo", stage: 2 },
  { id: 6, ru: "Кот", es: "Gato", stage: 2 },
  { id: 7, ru: "Видеть", es: "Ver", stage: 3 },
  { id: 8, ru: "Книга", es: "Libro", stage: 3 },
  { id: 9, ru: "Вода", es: "Agua", stage: 4 },
  { id: 10, ru: "Друг", es: "Amigo", stage: 5 },
  { id: 11, ru: "Время", es: "Tiempo", stage: 6 },
  { id: 12, ru: "Идти", es: "Ir (a pie)", stage: 7 },
  { id: 13, ru: "Ехать", es: "Ir (transporte)", stage: 7 },
  { id: 14, ru: "Выход", es: "Salida", stage: 8 },
  { id: 15, ru: "Если", es: "Si (condicional)", stage: 9 },
  { id: 16, ru: "Человек", es: "Persona/Humano", stage: 10 },
  { id: 17, ru: "Политика", es: "Política", stage: 11 },
  { id: 18, ru: "Чувство", es: "Sentimiento", stage: 11 },
  { id: 19, ru: "Опыт", es: "Experiencia", stage: 12 },
  { id: 20, ru: "Свобода", es: "Libertad", stage: 12 },
];

const STORIES = [
  { id: 1, title: "Знакомство с Иваном", stage: 1, content: "– Привет! Меня зовут Иван. (Hola, me llamo Iván).\n– А меня зовут Анна. (Y yo me llamo Anna).\n– Очень приятно. (Mucho gusto)." },
  { id: 2, title: "В магазине", stage: 3, content: "– Сколько стоит этот хлеб? (¿Cuánto cuesta este pan?).\n– Он стоит 50 рублей. (Cuesta 50 rublos).\n– Дайте, пожалуйста. (Deme uno, por favor)." },
  { id: 3, title: "Путешествие в Санкт-Петербург", stage: 7, content: "Вчера я ездил в Санкт-Петербург на поезде. Город очень красивый. Я гулял по Невскому проспекту и видел Эрмитаж." },
  { id: 4, title: "Планы на будущее", stage: 11, content: "Если бы у меня было больше времени, я бы научился играть на пианино. Но сейчас я занят политикой и работой." }
];

const ACHIEVEMENTS = [
    { id: 1, title: "Primeros Pasos", desc: "Completa la Etapa 1", icon: <Brain size={18} />, requiredStage: 2 },
    { id: 2, title: "Hablante A1", desc: "Alcanza la Etapa 4", icon: <MessageCircle size={18} />, requiredStage: 4 },
    { id: 3, title: "Gramático", desc: "Domina los casos (Etapa 6)", icon: <Book size={18} />, requiredStage: 6 },
    { id: 4, title: "Viajero", desc: "Aprende verbos de movimiento (Etapa 8)", icon: <Map size={18} />, requiredStage: 8 },
    { id: 5, title: "Experto B1", desc: "Completa el curso", icon: <Trophy size={18} />, requiredStage: 13 },
];

// --- COMPONENTS ---

// 1. KNOWLEDGE SECTION (Sin Cambios Mayores)
const KnowledgeSection = ({ currentProgress, updateProgress }) => {
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [showTheory, setShowTheory] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [selectedOption, setSelectedOption] = useState(null); // Track wrong choice
  const [isLoadingExercise, setIsLoadingExercise] = useState(false);
  
  // AI States
  const [detailedTheory, setDetailedTheory] = useState(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [errorExplanation, setErrorExplanation] = useState(null); // AI explanation for wrong answers
  const [isLoadingExplanation, setIsLoadingExplanation] = useState(false);

  useEffect(() => {
    if (selectedTopic) {
      setDetailedTheory(null);
      setIsLoadingDetails(false);
    }
  }, [selectedTopic]);

  // Reset explanation when changing question
  useEffect(() => {
    setErrorExplanation(null);
    setSelectedOption(null);
  }, [currentQuestionIndex]);

  const handleTopicClick = (topic, stageId) => {
    const shuffledQuestions = [...topic.questionBank].sort(() => Math.random() - 0.5);
    setSelectedTopic({ ...topic, questionBank: shuffledQuestions, stageId });
    setShowTheory(true);
    setCurrentQuestionIndex(0);
    setFeedback(null);
  };

  const handleAnswer = (option) => {
    const isCorrect = option === selectedTopic.questionBank[currentQuestionIndex].a;
    setFeedback(isCorrect ? 'correct' : 'incorrect');
    setSelectedOption(option);
    
    if (isCorrect) {
       updateProgress('topics', `${selectedTopic.stageId}-${selectedTopic.title}`);
    }
  };

  const nextQuestion = () => {
    const nextIdx = (currentQuestionIndex + 1) % selectedTopic.questionBank.length;
    setCurrentQuestionIndex(nextIdx);
    setFeedback(null);
  };

  const handleExplainError = async () => {
    if (!selectedOption) return;
    setIsLoadingExplanation(true);
    const question = selectedTopic.questionBank[currentQuestionIndex];
    
    const prompt = `
      Actúa como un profesor de ruso amable. El estudiante acaba de fallar una pregunta.
      Pregunta: "${question.q}"
      Opción Correcta: "${question.a}"
      Opción Elegida (Errónea): "${selectedOption}"
      Tema: "${selectedTopic.title}"

      Explica brevemente (max 2 frases) por qué la opción elegida es incorrecta y por qué la correcta es la correcta.
      Usa un tono alentador.
    `;

    const explanation = await callGemini(prompt);
    setErrorExplanation(explanation);
    setIsLoadingExplanation(false);
  };

  const handleGetDetailedTheory = async () => {
    setIsLoadingDetails(true);
    const prompt = `
      Actúa como un profesor de ruso experto.
      Tema: "${selectedTopic.title}".
      Contexto actual: "${selectedTopic.content}".

      Genera una explicación más detallada y estructurada para un estudiante.
      IMPORTANTE: Devuelve SOLO un objeto JSON válido (sin markdown, sin bloques de código) con este formato exacto:
      {
        "explanation": "Párrafo explicativo claro y conciso",
        "table": {
          "title": "Título de la tabla (ej: Terminaciones de Género)",
          "headers": ["Columna 1", "Columna 2", "Columna 3"],
          "rows": [
            ["Fila 1 Col 1", "Fila 1 Col 2", "Fila 1 Col 3"],
            ["Fila 2 Col 1", "Fila 2 Col 2", "Fila 2 Col 3"]
          ]
        },
        "examples": [
           { "ru": "Ejemplo en Ruso 1", "es": "Traducción 1" },
           { "ru": "Ejemplo en Ruso 2", "es": "Traducción 2" }
        ]
      }
    `;

    try {
      const responseText = await callGemini(prompt);
      const cleanJson = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
      const data = JSON.parse(cleanJson);
      setDetailedTheory(data);
    } catch (e) {
      console.error("Error parsing theory details:", e);
    }
    setIsLoadingDetails(false);
  };

  const handleAddExtraExercise = async () => {
    setIsLoadingExercise(true);
    const prompt = `
      Genera UN único ejercicio de opción múltiple para estudiantes principiantes de ruso.
      Tema: "${selectedTopic.title}".
      Contexto Teórico: "${selectedTopic.content}".
      Requisitos:
      1. La pregunta debe estar en español.
      2. Las opciones deben estar en ruso (cirílico).
      3. Debe ser diferente a los ejemplos típicos si es posible.
      Devuelve SOLAMENTE un objeto JSON válido (sin markdown, sin bloques de código) con este formato exacto:
      {
        "q": "Pregunta aquí",
        "options": ["Opción 1", "Opción 2", "Opción 3"],
        "a": "Opción Correcta"
      }
    `;

    try {
      const responseText = await callGemini(prompt);
      if (responseText && responseText !== "Error") {
        const cleanJson = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
        const newQuestion = JSON.parse(cleanJson);
        if (newQuestion.q && newQuestion.options && newQuestion.a) {
           const updatedBank = [...selectedTopic.questionBank, newQuestion];
           setSelectedTopic({ ...selectedTopic, questionBank: updatedBank });
           setCurrentQuestionIndex(updatedBank.length - 1);
           setFeedback(null);
           setIsLoadingExercise(false);
           return;
        }
      }
    } catch (e) {
      console.error("Error generating AI question", e);
    }
    
    // Fallback simple
    const fallbackQ = { q: "Pregunta generada (Fallback)", options: ["А", "Б", "В"], a: "А" };
    const updatedBank = [...selectedTopic.questionBank, fallbackQ];
    setSelectedTopic({ ...selectedTopic, questionBank: updatedBank });
    setCurrentQuestionIndex(updatedBank.length - 1);
    setFeedback(null);
    setIsLoadingExercise(false);
  };

  return (
    <div className="space-y-6 pb-20">
      <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
        <Brain className="text-blue-600" />
        Gramática y Teoría
      </h2>

      {selectedTopic ? (
        <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
            <button onClick={() => setSelectedTopic(null)} className="text-sm text-slate-500 hover:text-blue-600">
              ← Volver
            </button>
            <h3 className="font-semibold text-slate-800">{selectedTopic.title}</h3>
            <button onClick={() => setShowTheory(!showTheory)} className="text-blue-600">
              <Info size={20} />
            </button>
          </div>

          <div className="p-6">
            {showTheory ? (
              <div className="prose prose-slate max-w-none">
                <h4 className="text-lg font-bold mb-2 text-blue-800">Guía Teórica</h4>
                <p className="text-slate-600 leading-relaxed mb-6">{selectedTopic.content}</p>
                
                <div className="mb-8">
                   {!detailedTheory && !isLoadingDetails && (
                      <button 
                        onClick={handleGetDetailedTheory}
                        className="flex items-center gap-2 text-sm font-bold text-purple-600 bg-purple-50 hover:bg-purple-100 px-4 py-2 rounded-lg border border-purple-200 transition w-full justify-center sm:w-auto"
                      >
                         <Grid size={16} /> Ver Tabla y Detalles (IA) <Sparkles size={14} />
                      </button>
                   )}

                   {isLoadingDetails && (
                      <div className="flex items-center gap-2 text-slate-500 justify-center py-4">
                         <Loader className="animate-spin" size={20} />
                         <span>Consultando a la IA...</span>
                      </div>
                   )}

                   {detailedTheory && (
                      <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 animate-in fade-in slide-in-from-top-4">
                         <p className="text-slate-700 text-sm mb-4 leading-relaxed italic border-l-4 border-purple-400 pl-3">
                            {detailedTheory.explanation}
                         </p>
                         {detailedTheory.table && (
                           <div className="overflow-x-auto mb-4 bg-white rounded-lg border border-slate-200 shadow-sm">
                             <table className="w-full text-sm text-left">
                               <thead className="bg-slate-100 text-slate-700 font-bold uppercase text-xs">
                                 <tr>
                                   {detailedTheory.table.headers.map((h, i) => (
                                     <th key={i} className="px-4 py-3 border-b">{h}</th>
                                   ))}
                                 </tr>
                               </thead>
                               <tbody>
                                 {detailedTheory.table.rows.map((row, i) => (
                                   <tr key={i} className="border-b last:border-0 hover:bg-slate-50">
                                     {row.map((cell, j) => (
                                       <td key={j} className="px-4 py-3 text-slate-600">{cell}</td>
                                     ))}
                                   </tr>
                                 ))}
                               </tbody>
                             </table>
                           </div>
                         )}
                         {detailedTheory.examples && (
                           <div className="space-y-2">
                              <h5 className="font-bold text-slate-700 text-xs uppercase tracking-wide">Ejemplos Adicionales</h5>
                              <ul className="space-y-2">
                                {detailedTheory.examples.map((ex, i) => (
                                  <li key={i} className="bg-white px-3 py-2 rounded border border-slate-100 flex flex-col sm:flex-row sm:items-center sm:gap-2">
                                     <span className="font-bold text-blue-800">{ex.ru}</span>
                                     <span className="hidden sm:inline text-slate-300">|</span>
                                     <span className="text-slate-500 text-sm">{ex.es}</span>
                                  </li>
                                ))}
                              </ul>
                           </div>
                         )}
                      </div>
                   )}
                </div>

                <button 
                  onClick={() => setShowTheory(false)}
                  className="w-full bg-blue-600 text-white py-2 rounded-lg font-medium hover:bg-blue-700 transition"
                >
                  ¡Entendido! Ir a ejercicios
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                 <div className="flex flex-wrap justify-between items-center gap-2">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Ejercicio Práctico</span>
                    <div className="flex gap-2">
                        <button 
                          onClick={handleAddExtraExercise} 
                          disabled={isLoadingExercise}
                          className="text-xs flex items-center gap-1 text-green-600 hover:text-green-700 bg-green-50 px-2 py-1 rounded border border-green-200 transition disabled:opacity-50"
                        >
                            {isLoadingExercise ? <Loader size={14} className="animate-spin" /> : <PlusCircle size={14} />} 
                            {isLoadingExercise ? 'Generando...' : 'Ejercicio Infinito (IA)'}
                        </button>
                        
                        <button onClick={nextQuestion} className="text-xs flex items-center gap-1 text-slate-500 hover:text-blue-600">
                            <RefreshCw size={14} /> Siguiente
                        </button>
                    </div>
                 </div>
                 
                 <div className="text-xl font-medium text-slate-800 text-center py-4 animate-in fade-in duration-300">
                   {selectedTopic.questionBank[currentQuestionIndex].q}
                 </div>

                 <div className="grid gap-3">
                   {selectedTopic.questionBank[currentQuestionIndex].options.map((opt, idx) => (
                     <button 
                      key={idx}
                      onClick={() => handleAnswer(opt)}
                      disabled={feedback !== null}
                      className={`p-4 rounded-lg text-left transition border-2 ${
                        feedback === null 
                          ? 'border-slate-100 hover:border-blue-200 hover:bg-blue-50' 
                          : opt === selectedTopic.questionBank[currentQuestionIndex].a 
                            ? 'border-green-500 bg-green-50 text-green-700' 
                            : feedback === 'incorrect' && opt === selectedTopic.questionBank[currentQuestionIndex].a 
                              ? 'border-green-500 bg-green-50' 
                              : 'border-slate-100 opacity-50'
                      }`}
                     >
                       {opt}
                     </button>
                   ))}
                 </div>

                 {/* FEEDBACK AREA WITH AI EXPLANATION */}
                 {feedback && (
                   <div className={`p-4 rounded-lg text-center font-bold border transition-all animate-in slide-in-from-bottom-2 ${feedback === 'correct' ? 'bg-green-50 border-green-200 text-green-700' : 'bg-red-50 border-red-200 text-red-600'}`}>
                     {feedback === 'correct' ? '¡Excelente! Правильно!' : 'Incorrecto. Intenta de nuevo.'}
                     
                     {feedback === 'incorrect' && (
                        <div className="mt-3">
                             {!errorExplanation && !isLoadingExplanation && (
                                <button 
                                    onClick={handleExplainError}
                                    className="text-xs bg-white border border-red-200 text-red-600 px-3 py-1.5 rounded-full shadow-sm hover:bg-red-50 flex items-center gap-1 mx-auto"
                                >
                                    <Sparkles size={12} /> ¿Por qué está mal? (IA)
                                </button>
                             )}
                             
                             {isLoadingExplanation && <div className="text-xs text-red-400 mt-2 flex justify-center"><Loader size={14} className="animate-spin"/></div>}

                             {errorExplanation && (
                                 <div className="mt-3 text-xs text-left bg-white p-3 rounded border border-red-100 font-normal text-slate-600">
                                     <p className="font-bold text-red-400 mb-1 flex items-center gap-1"><Info size={12}/> Explicación IA:</p>
                                     {errorExplanation}
                                 </div>
                             )}
                        </div>
                     )}

                     {feedback === 'correct' && (
                        <button onClick={nextQuestion} className="block mx-auto mt-2 text-sm underline hover:text-green-800">Siguiente pregunta</button>
                     )}
                   </div>
                 )}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          {SEMESTERS.map((sem) => (
            <div key={sem.id} className="border-l-4 border-blue-500 pl-4">
              <h3 className="text-xl font-bold text-slate-800">{sem.title}</h3>
              <p className="text-slate-500 text-sm mb-4">{sem.desc}</p>
              
              <div className="space-y-3">
                {sem.stages.map((stage) => (
                  <div key={stage.id} className="bg-white rounded-lg border border-slate-200 p-4 shadow-sm">
                    <div className="font-semibold text-blue-900 mb-3">{stage.title}</div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {stage.topics.map((topic, i) => (
                        <button 
                          key={i}
                          onClick={() => handleTopicClick(topic, stage.id)}
                          className="flex items-center justify-between p-3 rounded bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-blue-700 transition group text-left"
                        >
                          <span className="text-sm font-medium">{topic.title}</span>
                          <ChevronRight size={16} className="opacity-0 group-hover:opacity-100 transition" />
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// 2. LIBRARY SECTION (SRS) - UNCHANGED
const LibrarySection = ({ currentStage }) => {
  const [activeTab, setActiveTab] = useState('learn');
  const [flashcardIndex, setFlashcardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isWritingMode, setIsWritingMode] = useState(false);
  const [userInput, setUserInput] = useState('');
  const [writeFeedback, setWriteFeedback] = useState(null);
  const [aiExample, setAiExample] = useState(null);
  const [isLoadingAi, setIsLoadingAi] = useState(false);
  const [customWords, setCustomWords] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newWordRu, setNewWordRu] = useState('');
  const [newWordEs, setNewWordEs] = useState('');

  const allVocab = useMemo(() => [...VOCAB_DATA, ...customWords], [customWords]);
  const availableVocab = useMemo(() => allVocab.filter(v => v.stage <= currentStage + 2), [currentStage, allVocab]);
  
  const [vocabState, setVocabState] = useState(() => {
    const initialState = {};
    VOCAB_DATA.forEach(v => {
      initialState[v.id] = { status: 'new', nextReview: Date.now() }; 
    });
    return initialState;
  });

  const getFilteredVocab = (status) => {
    return availableVocab.filter(v => vocabState[v.id] && vocabState[v.id].status === status);
  };

  const handleSRS = (difficulty) => {
    const currentCard = getFilteredVocab('new')[flashcardIndex] || getFilteredVocab('learning')[flashcardIndex];
    if (!currentCard) return;

    setVocabState(prev => ({
      ...prev,
      [currentCard.id]: {
        ...prev[currentCard.id],
        status: difficulty === 'easy' ? 'mastered' : 'learning'
      }
    }));
    
    resetCard();
    const list = getFilteredVocab(activeTab === 'learn' ? 'new' : 'learning');
    if(flashcardIndex >= list.length - 1) {
        setFlashcardIndex(0);
    } else {
        setFlashcardIndex(prev => prev + 1);
    }
  };

  const resetCard = () => {
    setIsFlipped(false);
    setUserInput('');
    setWriteFeedback(null);
    setAiExample(null);
    setIsLoadingAi(false);
  };

  const handleWritingCheck = (correctAnswer) => {
    if (userInput.trim().toLowerCase() === correctAnswer.toLowerCase()) {
      setWriteFeedback('correct');
      setIsFlipped(true);
    } else {
      setWriteFeedback('incorrect');
    }
  };

  const handleAddWord = () => {
    if (!newWordRu || !newWordEs) return;
    const newId = Date.now();
    const newWord = { id: newId, ru: newWordRu, es: newWordEs, stage: currentStage }; 
    
    setCustomWords([...customWords, newWord]);
    setVocabState(prev => ({
        ...prev,
        [newId]: { status: 'new', nextReview: Date.now() }
    }));
    setNewWordRu('');
    setNewWordEs('');
    setShowAddForm(false);
  };

  const handleGenerateAiExample = async (word) => {
    setIsLoadingAi(true);
    setAiExample(null);
    const prompt = `Genera una frase muy sencilla y corta en ruso usando la palabra '${word}'. La frase debe ser nivel principiante. Muestra solo la frase en ruso y su traducción al español, separadas por un guión o nueva línea.`;
    const result = await callGemini(prompt);
    setAiExample(result);
    setIsLoadingAi(false);
  };

  const learningList = [...getFilteredVocab('new'), ...getFilteredVocab('learning')];
  const currentCard = learningList[flashcardIndex];

  return (
    <div className="flex flex-col space-y-4 w-full">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
        <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <Book className="text-purple-600" />
          Vocabulario
        </h2>
        
        <div className="flex items-center gap-2">
            <button 
              onClick={() => setShowAddForm(true)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold bg-blue-100 text-blue-700 hover:bg-blue-200 transition"
            >
              <PlusCircle size={14} /> Añadir Palabra
            </button>
            {activeTab === 'learn' && learningList.length > 0 && (
              <button 
                onClick={() => { setIsWritingMode(!isWritingMode); resetCard(); }}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold transition border ${
                  isWritingMode 
                    ? 'bg-purple-100 text-purple-700 border-purple-300' 
                    : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Edit3 size={14} />
                {isWritingMode ? 'Escritura' : 'Lectura'}
              </button>
            )}
        </div>
      </div>

      {showAddForm && (
        <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-lg mb-4 animate-in slide-in-from-top-4">
            <h3 className="font-bold text-slate-700 mb-3 flex justify-between items-center">
                Nueva Palabra
                <button onClick={() => setShowAddForm(false)} className="text-slate-400 hover:text-red-500"><X size={16}/></button>
            </h3>
            <div className="space-y-3">
                <input 
                    type="text" 
                    placeholder="En Ruso (ej: Собака)" 
                    value={newWordRu}
                    onChange={(e) => setNewWordRu(e.target.value)}
                    className="w-full p-2 border rounded focus:border-purple-500 outline-none"
                />
                <input 
                    type="text" 
                    placeholder="En Español (ej: Perro)" 
                    value={newWordEs}
                    onChange={(e) => setNewWordEs(e.target.value)}
                    className="w-full p-2 border rounded focus:border-purple-500 outline-none"
                />
                <button 
                    onClick={handleAddWord}
                    className="w-full bg-purple-600 text-white py-2 rounded font-bold hover:bg-purple-700 flex justify-center items-center gap-2"
                >
                    <Save size={16} /> Guardar
                </button>
            </div>
        </div>
      )}

      <div className="flex bg-slate-100 p-1 rounded-lg">
        {['learn', 'mastered', 'all'].map(tab => (
          <button
            key={tab}
            onClick={() => { setActiveTab(tab); setFlashcardIndex(0); resetCard(); }}
            className={`flex-1 py-2 text-sm font-medium rounded-md transition ${activeTab === tab ? 'bg-white shadow text-purple-700' : 'text-slate-500 hover:text-slate-700'}`}
          >
            {tab === 'learn' ? 'Aprender' : tab === 'mastered' ? 'Dominadas' : 'Por Aprender'}
          </button>
        ))}
      </div>

      <div className="flex-1">
        {activeTab === 'learn' ? (
           learningList.length > 0 && currentCard ? (
            <div className="w-full flex flex-col items-center justify-start sm:justify-center space-y-6 min-h-[50vh]">
              
              <div 
                  onClick={() => { if(!isWritingMode) setIsFlipped(!isFlipped) }}
                   className={`w-full max-w-[85vw] sm:max-w-sm bg-white rounded-2xl shadow-xl border border-slate-200 flex flex-col items-center justify-center relative overflow-hidden transition-all duration-300
                   ${!isWritingMode ? 'min-h-[250px] cursor-pointer active:scale-95' : 'h-auto p-6'}
                   ${writeFeedback === 'correct' ? 'border-green-400 bg-green-50' : ''}
               ${writeFeedback === 'incorrect' ? 'border-red-400 bg-red-50' : ''}
                 `}
>
                {!isWritingMode ? (
                 <div className="text-center p-4 w-full break-words">
                 <p className="text-xs text-slate-400 mb-2 uppercase tracking-wider">{isFlipped ? 'Español' : 'Ruso'}</p>
      
                 {/* --- BORRA EL H3 VIEJO Y PEGA ESTE NUEVO AQUÍ --- */}
                 <h3 className="text-3xl sm:text-4xl font-bold text-slate-800 break-words w-full px-4 leading-tight">
                 {isFlipped ? currentCard.es : currentCard.ru}
                 </h3>

      {!isFlipped && <p className="mt-6 text-purple-400 text-xs animate-pulse">Toca para voltear</p>}
      
      {isFlipped && (
                        <div className="mt-6 pt-4 border-t border-slate-100 w-full" onClick={(e) => e.stopPropagation()}>
                           {!aiExample && !isLoadingAi && (
                             <button 
                               onClick={() => handleGenerateAiExample(currentCard.ru)}
                               className="flex items-center justify-center gap-1 mx-auto text-xs font-bold text-purple-600 bg-purple-50 px-3 py-1 rounded-full hover:bg-purple-100 transition"
                             >
                               <Sparkles size={12} /> Ejemplo Mágico (IA)
                             </button>
                           )}
                           {isLoadingAi && (
                             <div className="flex justify-center text-purple-400"><Loader className="animate-spin" size={20}/></div>
                           )}
                           {aiExample && (
                             <div className="bg-purple-50 p-3 rounded-lg text-sm text-slate-700 text-left animate-in fade-in">
                               <p className="font-semibold text-purple-800 text-xs mb-1">Ejemplo IA:</p>
                               <div className="whitespace-pre-wrap italic">{aiExample}</div>
                             </div>
                           )}
                        </div>
                      )}
                    </div>
                ) : (
                    <div className="w-full text-center space-y-4">
                       <div>
                         <p className="text-xs font-bold text-slate-400 uppercase">Traduce al Ruso</p>
                         <h3 className="text-3xl font-bold text-slate-800 mt-2">{currentCard.es}</h3>
                       </div>

                       {!isFlipped ? (
                         <div className="space-y-3 w-full">
                           <input 
                             type="text" 
                             value={userInput}
                             onChange={(e) => { setUserInput(e.target.value); setWriteFeedback(null); }}
                             placeholder="Escribe en cirílico..."
                             className="w-full p-3 text-center text-xl border-2 border-slate-200 rounded-lg focus:border-purple-500 focus:outline-none bg-slate-50"
                           />
                           <button 
                             onClick={() => handleWritingCheck(currentCard.ru)}
                             className="w-full py-2 bg-purple-600 text-white rounded-lg font-bold hover:bg-purple-700 transition flex justify-center items-center gap-2"
                           >
                             Comprobar <ArrowRight size={16} />
                           </button>
                           {writeFeedback === 'incorrect' && (
                             <p className="text-red-500 text-sm font-bold animate-pulse">¡Incorrecto! Intenta de nuevo.</p>
                           )}
                         </div>
                       ) : (
                         <div className="animate-in fade-in zoom-in duration-300">
                            <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-2">
                                <Check size={24} />
                            </div>
                            <p className="text-slate-500 text-sm">Respuesta Correcta:</p>
                            <h3 className="text-3xl font-bold text-green-700">{currentCard.ru}</h3>
                         </div>
                       )}
                    </div>
                )}
              </div>

              {isFlipped && (
                <div className="flex gap-4 w-full max-w-sm animate-in slide-in-from-bottom-4">
                   <button onClick={() => handleSRS('forgot')} className="flex-1 py-3 bg-red-100 text-red-700 rounded-lg font-bold hover:bg-red-200">Olvidé</button>
                   <button onClick={() => handleSRS('hard')} className="flex-1 py-3 bg-yellow-100 text-yellow-700 rounded-lg font-bold hover:bg-yellow-200">Difícil</button>
                   <button onClick={() => handleSRS('easy')} className="flex-1 py-3 bg-green-100 text-green-700 rounded-lg font-bold hover:bg-green-200">Fácil</button>
                </div>
              )}
            </div>
           ) : (
             <div className="text-center py-20 text-slate-500">
               <Trophy size={48} className="mx-auto text-yellow-400 mb-4" />
               <p>¡Todo repasado por hoy!</p>
             </div>
           )
        ) : (
          <div className="grid grid-cols-1 gap-2 overflow-y-auto max-h-[60vh]">
             {(activeTab === 'mastered' ? getFilteredVocab('mastered') : availableVocab.filter(v => vocabState[v.id] && vocabState[v.id].status === 'new')).map(word => (
               <div key={word.id} className="bg-white p-4 rounded-lg shadow-sm flex justify-between items-center border border-slate-100">
                 <span className="text-lg font-bold text-slate-800">{word.ru}</span>
                 <span className="text-slate-500">{word.es}</span>
               </div>
             ))}
          </div>
        )}
      </div>
    </div>
  );
};

// 3. THE TRIP SECTION - UNCHANGED
const TripSection = ({ currentStage }) => {
  const [reading, setReading] = useState(null);
  const [isChatMode, setIsChatMode] = useState(false);
  const [chatHistory, setChatHistory] = useState([
    { role: 'model', text: 'Привет! Меня зовут Ирина. Я твой учитель. Как дела? (Hola! Me llamo Irina. Soy tu profesora. ¿Cómo estás?)' }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  
  const [showStoryGen, setShowStoryGen] = useState(false);
  const [storyTopic, setStoryTopic] = useState('');
  const [isGeneratingStory, setIsGeneratingStory] = useState(false);
  const [generatedStory, setGeneratedStory] = useState(null);

  const chatEndRef = useRef(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isChatMode) scrollToBottom();
  }, [chatHistory, isChatMode]);

  const handleSendMessage = async () => {
    if (!chatInput.trim()) return;

    const userMsg = chatInput;
    setChatInput('');
    setChatHistory(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsChatLoading(true);

    const prompt = `
      You are Irina, a friendly Russian language tutor for beginners.
      User message: "${userMsg}"
      Conversation history: ${JSON.stringify(chatHistory.slice(-4))}
      
      Instructions:
      1. Reply in simple Russian (Cyrillic).
      2. Provide the Spanish translation in parentheses immediately after the Russian sentence.
      3. Keep it short and encouraging.
      4. Correct any major mistakes gently.
    `;

    const response = await callGemini(prompt);
    setChatHistory(prev => [...prev, { role: 'model', text: response }]);
    setIsChatLoading(false);
  };

  const handleGenerateStory = async () => {
    if (!storyTopic.trim()) return;
    setIsGeneratingStory(true);
    setGeneratedStory(null);

    const prompt = `
      Escribe una historia muy corta (máximo 4-5 frases) en ruso nivel principiante (A1/A2).
      Tema: "${storyTopic}".
      Incluye la traducción al español línea por línea o en un párrafo separado.
      Usa vocabulario sencillo.
    `;

    const storyText = await callGemini(prompt);
    setGeneratedStory({ title: `Aventura: ${storyTopic}`, content: storyText, stage: "Personalizada" });
    setIsGeneratingStory(false);
    setReading({ title: `Aventura: ${storyTopic}`, content: storyText, stage: "Personalizada" });
    setShowStoryGen(false);
    setStoryTopic('');
  };

  if (isChatMode) {
    return (
      <div className="h-[80vh] flex flex-col pb-20">
        <div className="flex items-center gap-2 mb-4">
           <button onClick={() => setIsChatMode(false)} className="text-sm text-slate-500 hover:text-green-600">
             ← Volver
           </button>
           <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
             <Sparkles className="text-green-600" size={20} /> Chat con Irina
           </h2>
        </div>

        <div className="flex-1 bg-white rounded-xl shadow border border-slate-200 overflow-hidden flex flex-col">
           <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
              {chatHistory.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                   <div className={`max-w-[80%] p-3 rounded-lg text-sm ${msg.role === 'user' ? 'bg-green-600 text-white rounded-br-none' : 'bg-white border border-slate-200 text-slate-800 rounded-bl-none shadow-sm'}`}>
                      {msg.text}
                   </div>
                </div>
              ))}
              {isChatLoading && (
                <div className="flex justify-start">
                  <div className="bg-slate-100 p-3 rounded-lg rounded-bl-none flex items-center gap-2 text-slate-500 text-sm">
                    <Loader className="animate-spin" size={14} /> Irina está escribiendo...
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
           </div>

           <div className="p-3 bg-white border-t border-slate-100 flex gap-2">
              <input 
                type="text" 
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="Escribe en ruso (o español)..."
                className="flex-1 border rounded-full px-4 py-2 text-sm focus:outline-none focus:border-green-500 bg-slate-50"
              />
              <button 
                onClick={handleSendMessage}
                disabled={isChatLoading || !chatInput.trim()}
                className="bg-green-600 text-white p-2 rounded-full hover:bg-green-700 disabled:opacity-50 transition"
              >
                <Send size={18} />
              </button>
           </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20">
      <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
        <Map className="text-green-600" />
        The Trip (Lecturas)
      </h2>

      {reading ? (
        <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-6 animate-in slide-in-from-right-4">
          <button onClick={() => setReading(null)} className="text-sm text-slate-500 hover:text-green-600 mb-4 flex items-center gap-1">
             ← Volver a la lista
          </button>
          <h3 className="text-xl font-bold text-green-800 mb-4">{reading.title}</h3>
          <div className="prose prose-slate bg-green-50 p-6 rounded-lg whitespace-pre-line font-serif text-lg">
            {reading.content}
          </div>
          <p className="mt-4 text-xs text-slate-400">Nivel recomendado: {reading.stage}</p>
        </div>
      ) : (
        <div className="grid gap-4">
          
          <div className="grid grid-cols-2 gap-3">
            <div 
                onClick={() => setIsChatMode(true)}
                className="col-span-1 p-4 rounded-xl border border-green-200 bg-green-50 hover:bg-green-100 hover:shadow-md transition cursor-pointer flex flex-col items-center text-center gap-2"
            >
                <div className="p-2 rounded-full bg-white text-green-600 shadow-sm">
                    <MessageCircle size={24} />
                </div>
                <div>
                    <h4 className="font-bold text-green-900 text-sm">Chat Irina</h4>
                    <p className="text-[10px] text-green-700">Conversación IA</p>
                </div>
            </div>

            <div 
                onClick={() => setShowStoryGen(!showStoryGen)}
                className="col-span-1 p-4 rounded-xl border border-purple-200 bg-purple-50 hover:bg-purple-100 hover:shadow-md transition cursor-pointer flex flex-col items-center text-center gap-2"
            >
                <div className="p-2 rounded-full bg-white text-purple-600 shadow-sm">
                    <Feather size={24} />
                </div>
                <div>
                    <h4 className="font-bold text-purple-900 text-sm">Generar Historia</h4>
                    <p className="text-[10px] text-purple-700">Aventura Infinita</p>
                </div>
            </div>
          </div>

          {showStoryGen && (
            <div className="bg-white p-4 rounded-xl border border-purple-200 shadow-lg animate-in fade-in slide-in-from-top-2">
                <h4 className="font-bold text-purple-900 mb-2 flex items-center gap-2">
                   <Sparkles size={16}/> Nueva Aventura (IA)
                </h4>
                <div className="flex gap-2">
                    <input 
                        type="text" 
                        placeholder="Ej: Un oso en el metro..." 
                        value={storyTopic}
                        onChange={(e) => setStoryTopic(e.target.value)}
                        className="flex-1 border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-purple-500"
                    />
                    <button 
                        onClick={handleGenerateStory}
                        disabled={isGeneratingStory || !storyTopic.trim()}
                        className="bg-purple-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-purple-700 disabled:opacity-50 flex items-center gap-2"
                    >
                        {isGeneratingStory ? <Loader className="animate-spin" size={16}/> : 'Crear'}
                    </button>
                </div>
            </div>
          )}

          <div className="border-t border-slate-100 my-1"></div>
          <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-2">Historias Clásicas</p>

          {STORIES.map(story => {
            const isLocked = currentStage < story.stage;
            return (
              <div 
                key={story.id} 
                onClick={() => !isLocked && setReading(story)}
                className={`relative p-5 rounded-xl border-2 transition cursor-pointer flex items-center justify-between
                  ${isLocked 
                    ? 'border-slate-100 bg-slate-50 opacity-70' 
                    : 'border-green-100 bg-white hover:border-green-400 hover:shadow-md'}`}
              >
                 <div className="flex items-center gap-4">
                   <div className={`p-3 rounded-full ${isLocked ? 'bg-slate-200' : 'bg-green-100 text-green-600'}`}>
                      {isLocked ? <Lock size={20} /> : <PlayCircle size={20} />}
                   </div>
                   <div>
                     <h4 className="font-bold text-slate-800">{story.title}</h4>
                     <p className="text-xs text-slate-500">Etapa {story.stage}</p>
                   </div>
                 </div>
                 {isLocked && <span className="text-xs font-bold text-slate-400 bg-slate-200 px-2 py-1 rounded">Bloqueado</span>}
              </div>
            )
          })}
        </div>
      )}
    </div>
  );
};

// 4. THE BEACH SECTION (PROGRESS) - UPDATED WITH BETTER ANIMATION
const BeachSection = ({ currentStage, totalStages = 12, startDate }) => {
  const [coachMessage, setCoachMessage] = useState(null);
  const [isLoadingCoach, setIsLoadingCoach] = useState(false);
  const progress = (currentStage / totalStages) * 100;
  
  const estimatedDate = new Date(startDate);
  estimatedDate.setMonth(estimatedDate.getMonth() + (12 - currentStage) * 2);
  
  const getLevel = () => {
    if (currentStage <= 3) return "A1 (Acceso)";
    if (currentStage <= 6) return "A2 (Plataforma)";
    if (currentStage <= 9) return "B1 (Umbral)";
    return "B1+ (Independencia)";
  };

  const handleCoachFeedback = async () => {
    setIsLoadingCoach(true);
    setCoachMessage(null);
    const prompt = `Actúa como un entrenador personal de ruso llamado Irina. El estudiante está en la Etapa ${currentStage} de 12. Ha aprendido ${currentStage * 15} palabras aprox. Dame un consejo breve, estratégico y muy motivador en español para seguir avanzando, mencionando algo específico de su nivel.`;
    const message = await callGemini(prompt);
    setCoachMessage(message);
    setIsLoadingCoach(false);
  };

  // Calculate sun position based on progress
  const sunLeft = 10 + (progress * 0.7); // Moves from 10% to 80%
  const sunTop = 40 - (progress * 0.3);  // Moves from 40% down to 10% (arc)
  const sunColorClass = progress < 40 ? 'text-orange-400' : progress < 70 ? 'text-yellow-400' : 'text-yellow-300';

  // Calculate water level rise
  const waterLevelMap = {0: 'h-1/4', 25: 'h-[28%]', 50: 'h-1/3', 75: 'h-[38%]', 100: 'h-[42%]'};
  let currentWaterLevel = 'h-1/4';
  if (progress > 75) currentWaterLevel = waterLevelMap[100];
  else if (progress > 50) currentWaterLevel = waterLevelMap[75];
  else if (progress > 25) currentWaterLevel = waterLevelMap[50];
  else if (progress > 0) currentWaterLevel = waterLevelMap[25];

  return (
    <div className="space-y-6 pb-20">
      <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
        <Sun className="text-orange-500" />
        The Beach (Progreso)
      </h2>

      {/* CABIN VISUALIZATION */}
      <div className="bg-white p-6 rounded-2xl shadow-lg border border-blue-100 overflow-hidden relative">
        <div className="aspect-video w-full bg-sky-300 rounded-xl overflow-hidden relative border-4 border-white shadow-inner mb-6">
          
          {/* Sun - Dynamic Position and Color */}
          <div 
             className="absolute transition-all duration-1000 ease-in-out z-10"
             style={{ left: `${sunLeft}%`, top: `${sunTop}%` }}
          >
            <Sun className={`w-14 h-14 ${sunColorClass} animate-pulse transition-colors duration-1000`} fill="currentColor" />
          </div>

          {/* Clouds - Drifting smoothly */}
          <div className="absolute top-8 left-10 text-white opacity-60 animate-[bounce_8s_infinite_ease-in-out]">
             <svg width="80" height="40" viewBox="0 0 100 50" fill="currentColor"><path d="M20 40 Q 30 10 50 30 T 90 40 Z" /></svg>
          </div>
          <div className="absolute top-16 right-20 text-white opacity-40 animate-[bounce_12s_infinite_ease-in-out_reverse]">
             <svg width="60" height="30" viewBox="0 0 100 50" fill="currentColor"><path d="M20 40 Q 30 10 50 30 T 90 40 Z" /></svg>
          </div>

          {/* Ocean - Rising tide */}
          <div className={`absolute bottom-0 w-full ${currentWaterLevel} bg-blue-500 transition-all duration-1000 ease-in-out z-0`}></div>
          <div className={`absolute bottom-0 w-full ${currentWaterLevel} bg-blue-400 translate-y-2 opacity-70 transition-all duration-1000 ease-in-out z-0`}></div>

          {/* Sand */}
          <div className="absolute bottom-0 w-full h-1/5 bg-amber-200 rounded-t-[50%] scale-x-150 z-10"></div>
          
          {/* DYNAMIC CABIN CONSTRUCTION */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-40 h-40 flex flex-col justify-end items-center z-20">
             {/* Foundation - Grows horizontally */}
             <div className={`w-36 h-4 bg-stone-500 rounded origin-bottom transition-transform duration-1000 delay-0 ${progress > 0 ? 'scale-x-100' : 'scale-x-0'}`}></div>
             
             {/* Walls - Grow vertically from foundation */}
             <div className={`absolute bottom-4 w-32 h-24 bg-amber-700 origin-bottom transition-transform duration-1000 delay-300 ${progress > 25 ? 'scale-y-100' : 'scale-y-0'}`}></div>
             
             {/* Roof - Drops from above */}
             <div 
                className={`absolute bottom-28 w-0 h-0 border-l-[70px] border-l-transparent border-r-[70px] border-r-transparent border-b-[60px] border-b-amber-900 transition-all duration-1000 delay-500 ease-out
                ${progress > 50 ? 'translate-y-0 opacity-100' : '-translate-y-[200%] opacity-0'}`}
             ></div>
             
             {/* Door & Window - Pop in */}
             <div className={`absolute bottom-4 left-6 w-8 h-14 bg-amber-900 rounded-t-lg transition-transform duration-500 delay-700 cubic-bezier(0.34, 1.56, 0.64, 1) ${progress > 75 ? 'scale-100' : 'scale-0'}`}></div>
             <div className={`absolute bottom-12 right-8 w-8 h-8 bg-sky-300 border-2 border-white transition-transform duration-500 delay-800 cubic-bezier(0.34, 1.56, 0.64, 1) ${progress > 75 ? 'scale-100' : 'scale-0'}`}></div>
          </div>
        </div>

        {/* PROGRESS BAR */}
        <div className="mb-2">
            <div className="flex justify-between text-sm mb-1 font-bold text-slate-700">
                <span>Construcción</span>
                <span>{Math.round(progress)}%</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-3">
                <div 
                className="bg-orange-500 h-3 rounded-full transition-all duration-1000 shadow-sm" 
                style={{ width: `${progress}%` }}
                ></div>
            </div>
        </div>
      </div>

      {/* QUICK STATS GRID */}
      <div className="grid grid-cols-2 gap-3">
         <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex flex-col items-center justify-center gap-1">
             <Flame className="text-orange-500 mb-1" size={24} />
             <span className="text-2xl font-bold text-slate-800">5</span>
             <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Racha Días</span>
         </div>
         <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex flex-col items-center justify-center gap-1">
             <Book className="text-purple-500 mb-1" size={24} />
             <span className="text-2xl font-bold text-slate-800">{(currentStage * 15) + 12}</span>
             <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Palabras</span>
         </div>
         <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex flex-col items-center justify-center gap-1">
             <TrendingUp className="text-green-500 mb-1" size={24} />
             <span className="text-2xl font-bold text-slate-800">{getLevel().split(' ')[0]}</span>
             <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Nivel CEFR</span>
         </div>
         <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex flex-col items-center justify-center gap-1">
             <Calendar className="text-blue-500 mb-1" size={24} />
             <span className="text-xl font-bold text-slate-800">12h</span>
             <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Tiempo Total</span>
         </div>
      </div>

      {/* ACHIEVEMENTS */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
        <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Award className="text-yellow-500" /> Logros Desbloqueados
        </h3>
        <div className="space-y-3">
            {ACHIEVEMENTS.map(ach => {
                const isUnlocked = currentStage >= ach.requiredStage;
                return (
                    <div key={ach.id} className={`flex items-center gap-3 p-3 rounded-lg border ${isUnlocked ? 'bg-yellow-50 border-yellow-200' : 'bg-slate-50 border-slate-100 opacity-60'}`}>
                        <div className={`p-2 rounded-full ${isUnlocked ? 'bg-white text-yellow-500 shadow-sm' : 'bg-slate-200 text-slate-400'}`}>
                            {ach.icon}
                        </div>
                        <div>
                            <h4 className={`font-bold text-sm ${isUnlocked ? 'text-slate-800' : 'text-slate-500'}`}>{ach.title}</h4>
                            <p className="text-xs text-slate-400">{ach.desc}</p>
                        </div>
                        {isUnlocked && <Check size={16} className="ml-auto text-yellow-600" />}
                    </div>
                )
            })}
        </div>
      </div>

      {/* AI COACH CARD */}
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
         <div className="absolute top-0 right-0 p-4 opacity-20">
             <Zap size={100} />
         </div>
         <div className="relative z-10">
             <h3 className="font-bold text-lg mb-2 flex items-center gap-2">
                <Sparkles className="text-yellow-300" /> Entrenador IA
             </h3>
             <p className="text-indigo-100 text-sm mb-4">
                Irina analiza tu progreso y te da consejos personalizados para acelerar tu aprendizaje.
             </p>
             
             {!coachMessage && !isLoadingCoach && (
                 <button 
                    onClick={handleCoachFeedback}
                    className="bg-white text-indigo-600 font-bold py-2 px-4 rounded-full shadow-md hover:bg-indigo-50 transition w-full"
                 >
                    ✨ Consultar a Irina
                 </button>
             )}

             {isLoadingCoach && (
                 <div className="flex justify-center py-2">
                     <Loader className="animate-spin text-white" />
                 </div>
             )}

             {coachMessage && (
                 <div className="bg-white/10 backdrop-blur-md p-4 rounded-xl border border-white/20 animate-in fade-in slide-in-from-bottom-2">
                     <p className="text-sm italic">"{coachMessage}"</p>
                     <button onClick={() => setCoachMessage(null)} className="text-xs text-indigo-200 mt-2 hover:text-white underline">Cerrar</button>
                 </div>
             )}
         </div>
      </div>
    </div>
  );
};

// --- MAIN APP ---

const App = () => {
  const [activeTab, setActiveTab] = useState('knowledge');

  // 1. ESTADO INTELIGENTE: Busca en LocalStorage al iniciar
  const [userProgress, setUserProgress] = useState(() => {
    // Intentamos leer si ya hay progreso guardado
    const saved = localStorage.getItem('rusoAppProgress');
    if (saved) {
      return JSON.parse(saved);
    }
    // Si no hay nada (es usuario nuevo), iniciamos desde cero
    return {
      currentStage: 1, // Empezamos en etapa 1
      completedTopics: [],
      completedSemesters: [], // Aseguramos que exista este array
      xp: 0, // Iniciamos XP
      startDate: new Date().toISOString()
    };
  });

  // 2. GUARDADO AUTOMÁTICO: Cada vez que 'userProgress' cambie, lo guardamos
  useEffect(() => {
    localStorage.setItem('rusoAppProgress', JSON.stringify(userProgress));
    // Un pequeño log para que veas en la consola que está funcionando
    console.log(" Progreso guardado automáticamente:", userProgress);
  }, [userProgress]);

  const updateProgress = (type, value) => {
    console.log("Progress updated:", type, value);
  };

  const advanceStage = () => {
     setUserProgress(prev => ({...prev, currentStage: prev.currentStage >= 12 ? 1 : prev.currentStage + 1}));
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10 px-4 py-3 flex justify-between items-center shadow-sm">
        <h1 className="font-bold text-xl text-blue-900">Ruso: El Viaje</h1>
        <div className="text-xs text-slate-400 flex items-center gap-2">
            <span onClick={advanceStage} className="cursor-pointer hover:text-blue-600 select-none">
                Semestre {Math.ceil(userProgress.currentStage / 3)} | Etapa {userProgress.currentStage}
            </span>
        </div>
      </header>
      <main className="max-w-2xl mx-auto p-4 pb-32">
        {activeTab === 'knowledge' && <KnowledgeSection currentProgress={userProgress} updateProgress={updateProgress} />}
        {activeTab === 'library' && <LibrarySection currentStage={userProgress.currentStage} />}
        {activeTab === 'trip' && <TripSection currentStage={userProgress.currentStage} />}
        {activeTab === 'beach' && <BeachSection currentStage={userProgress.currentStage} startDate={userProgress.startDate} />}
      </main>
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-6 py-2 flex justify-between items-center z-20 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] md:max-w-2xl md:mx-auto md:relative md:border-none md:shadow-none md:bg-transparent">
        <button onClick={() => setActiveTab('knowledge')} className={`flex flex-col items-center p-2 rounded-lg transition ${activeTab === 'knowledge' ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'}`}>
          <Brain size={24} />
          <span className="text-[10px] font-medium mt-1">Teoría</span>
        </button>
        <button onClick={() => setActiveTab('library')} className={`flex flex-col items-center p-2 rounded-lg transition ${activeTab === 'library' ? 'text-purple-600' : 'text-slate-400 hover:text-slate-600'}`}>
          <Book size={24} />
          <span className="text-[10px] font-medium mt-1">Vocab.</span>
        </button>
        <button onClick={() => setActiveTab('trip')} className={`flex flex-col items-center p-2 rounded-lg transition ${activeTab === 'trip' ? 'text-green-600' : 'text-slate-400 hover:text-slate-600'}`}>
          <Map size={24} />
          <span className="text-[10px] font-medium mt-1">Viaje</span>
        </button>
        <button onClick={() => setActiveTab('beach')} className={`flex flex-col items-center p-2 rounded-lg transition ${activeTab === 'beach' ? 'text-orange-500' : 'text-slate-400 hover:text-slate-600'}`}>
          <Sun size={24} />
          <span className="text-[10px] font-medium mt-1">Progreso</span>
        </button>
      </nav>
    </div>
  );
};

export default App;