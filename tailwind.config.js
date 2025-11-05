/** @type {import('tailwindcss').Config} */
module.exports = {
	darkMode: ['class'],
	content: [
		'./pages/**/*.{ts,tsx}',
		'./components/**/*.{ts,tsx}',
		'./app/**/*.{ts,tsx}',
		'./src/**/*.{ts,tsx}',
	],
	theme: {
		container: {
			center: true,
			padding: '2rem',
			screens: {
				'2xl': '1400px',
			},
		},
		extend: {
			colors: {
				// Primary colors (Rainbow theme for cards)
				'coral-red': '#ff6b6b',
				'vibrant-orange': '#ff8e53',
				'sunny-yellow': '#ffe66d',
				'grass-green': '#51cf66',
				'sky-blue': '#4dabf7',
				'lavender-purple': '#9775fa',
				'pink-dream': '#ff6ec7',
				'turquoise': '#4ecdc4',
				// Neutral colors
				'dark-gray': '#2d3748',
				'medium-gray': '#4a5568',
				'light-gray': '#718096',
				'border-gray': '#e2e8f0',
				// Background colors
				'warm-cream': '#fffbf0',
				'pure-white': '#ffffff',
				'gradient-start': '#fff4e6',
				'gradient-end': '#fffbf0',
				// Semantic colors
				success: '#51cf66',
				warning: '#ffc078',
				error: '#ff6b6b',
				info: '#4dabf7',
			},
			spacing: {
				xs: '8px',
				sm: '16px',
				md: '24px',
				lg: '32px',
				xl: '48px',
				'2xl': '64px',
				'3xl': '96px',
			},
			borderRadius: {
				sm: '16px',
				md: '24px',
				lg: '32px',
				pill: '50px',
				full: '9999px',
			},
			boxShadow: {
				'sm-custom': '0 2px 8px rgba(45,55,72,0.08)',
				card: '0 8px 24px rgba(45,55,72,0.12)',
				'card-hover': '0 16px 48px rgba(45,55,72,0.18)',
				button: '0 8px 24px rgba(255,107,107,0.35)',
				modal: '0 24px 64px rgba(45,55,72,0.2)',
			},
			fontFamily: {
				primary: ['Fredoka', 'Baloo 2', 'Nunito', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
				chinese: ['PingFang SC', 'Microsoft YaHei', 'sans-serif'],
				mono: ['Monaco', 'Consolas', 'monospace'],
			},
			fontSize: {
				'hero-desktop': '64px',
				'hero-mobile': '48px',
				'section-desktop': '48px',
				'section-mobile': '36px',
				'card-title': '28px',
				'body-large': '19px',
			},
			keyframes: {
				'bounce-scale': {
					'0%, 100%': { transform: 'scale(1)' },
					'50%': { transform: 'scale(1.05)' },
				},
				'float': {
					'0%, 100%': { transform: 'translateY(0)' },
					'50%': { transform: 'translateY(-20px)' },
				},
				'confetti-fall': {
					'0%': { transform: 'translateY(-100vh) rotate(0deg)', opacity: '1' },
					'100%': { transform: 'translateY(100vh) rotate(360deg)', opacity: '0' },
				},
			},
			animation: {
				'bounce-scale': 'bounce-scale 2s ease-in-out infinite',
				'float': 'float 3s ease-in-out infinite',
				'confetti-fall': 'confetti-fall 3s linear forwards',
			},
		},
	},
	plugins: [require('tailwindcss-animate')],
}
