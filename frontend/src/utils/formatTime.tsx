export const formatTime = (timeInMinutes: number | undefined): string => {
  if (timeInMinutes == undefined) {
    return 'to be defined'
  } else if (timeInMinutes < 60) {
    return `${timeInMinutes} min`
  } else {
    return formatMinutesIntoHoursAndMinutes(timeInMinutes)
  }
};

const formatMinutesIntoHoursAndMinutes = (timeInMinutes: number): string => { 
  const hours = Math.floor(timeInMinutes / 60);
  const minutes = timeInMinutes % 60;
  return `${hours}h ${minutes}min`;
}