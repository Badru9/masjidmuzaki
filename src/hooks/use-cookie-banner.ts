import { useEffect, useState } from 'react';
import {
	acceptAllCookies,
	CookieConsentCategory,
	hasConsentDecision,
	isConsentGranted,
	onCookiePreferencesRequested,
	rejectOptionalCookies,
	saveConsent,
} from '@/lib/cookie-consent';

type ChoiceKey = 'analytics' | 'marketing' | 'platformAnalytics';

export function useCookieBanner() {
	const [isOpen, setIsOpen] = useState(false);
	const [isCustomizing, setIsCustomizing] = useState(false);
	const [choices, setChoices] = useState({ analytics: false, marketing: false, platformAnalytics: false });

	useEffect(() => {
		// The banner is hidden from public visitors by default. It only opens
		// when the footer "Cookie settings" link is clicked. Optional cookies
		// stay rejected (not granted) until the visitor explicitly opts in.
		return onCookiePreferencesRequested(() => {
			setChoices({
				analytics: isConsentGranted(CookieConsentCategory.Analytics),
				marketing: isConsentGranted(CookieConsentCategory.Marketing),
				platformAnalytics: isConsentGranted(CookieConsentCategory.PlatformAnalytics),
			});
			setIsCustomizing(true);
			setIsOpen(true);
		});
	}, []);

	function close() {
		setIsOpen(false);
		setIsCustomizing(false);
	}

	return {
		isOpen,
		isCustomizing,
		choices,
		setChoice(key: ChoiceKey, checked: boolean) {
			setChoices((current) => ({ ...current, [key]: checked }));
		},
		acceptAll() {
			acceptAllCookies();
			close();
		},
		rejectOptional() {
			rejectOptionalCookies();
			close();
		},
		customize() {
			setIsCustomizing(true);
		},
		saveChoices() {
			saveConsent(choices);
			close();
		},
	};
}
