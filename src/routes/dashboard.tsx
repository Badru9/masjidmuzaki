import { redirect } from 'react-router';

export function loader() {
	return redirect('/member');
}

export default function Dashboard() {
	return null;
}
