// Plain JS so tailwind.config.js can read it. Same tokens as the web.
const colors = {
  primary: '#2F6B5E',
  primaryPressed: '#245349',
  primaryForeground: '#FFFFFF',
  primaryTint: '#E6F0EC',
  accent: '#C9A66B',
  soft: '#F5E6E0',
  background: '#FAF8F5',
  card: '#FFFFFF',
  border: '#E8E3DB',
  text: '#1F2A2E',
  muted: '#6B7672',
  success: '#3F8F6B',
  warning: '#D99A3D',
  destructive: '#C8553D',
  info: '#4A7FA7',
}

const activityColors = {
  FEEDING: '#5B8DB8',
  SLEEP: '#8B7FB8',
  DIAPER: '#C9A66B',
  MEAL: '#D9895B',
  HEALTH: '#C8553D',
  MEDICATION: '#B5557A',
  PHOTO: '#2F6B5E',
  ATTENDANCE: '#3F8F6B',
}

module.exports = { colors, activityColors }
