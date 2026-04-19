/**
 * Gestiona el almacenamiento del ranking en localStorage
 */

const STORAGE_KEY = 'escape_room_ranking_v2';

export function getRanking() {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) return [];
  try {
    const parsed = JSON.parse(data);
    // Ordenar de menor a mayor tiempo
    return parsed.sort((a, b) => a.timeInSeconds - b.timeInSeconds);
  } catch (e) {
    console.error("Error leyendo localStorage", e);
    return [];
  }
}

export function saveScore(name, timeInSeconds, formattedTime) {
  const ranking = getRanking();
  
  const newScore = {
    id: Date.now(),
    name: name,
    timeInSeconds: timeInSeconds,
    formattedTime: formattedTime,
    date: new Date().toLocaleDateString()
  };
  
  ranking.push(newScore);
  // Re-ordenar por si acaso
  ranking.sort((a, b) => a.timeInSeconds - b.timeInSeconds);
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ranking));
}

export function deleteScore(id) {
  let ranking = getRanking();
  ranking = ranking.filter(score => score.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ranking));
}

export function clearAllScores() {
  localStorage.removeItem(STORAGE_KEY);
}
