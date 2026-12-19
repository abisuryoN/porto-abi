// The order of the 41 distinct photos in 647bd23. Publication permission was
// confirmed by the portfolio owner. Three byte-identical copies are omitted.
const scenes = [
  [1, 'board'],
  [2, 'indoor'],
  [3, 'lesson'],
  [4, 'indoor'],
  [14, 'courtyard'],
  [27, 'outdoors'],
  [41, 'group'],
]

export const teachingPhotos = Array.from({ length: scenes.at(-1)[0] }, (_, i) => {
  const number = i + 1
  return {
    file: 'album/' + String(number).padStart(2, '0') + '.webp',
    scene: scenes.find(([last]) => number <= last)[1],
  }
})
