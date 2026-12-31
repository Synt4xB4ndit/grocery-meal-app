import Link from 'next/link';

export default function Header() {
    return (
        <header className="w-full border-b-2">
            <nav className="flex items-center flex-row px-2 py-2 justify-between w-full">
                {/* left side - app name */}
                <div className="px-4">
                    <p>The nav header</p>
                </div>

                {/* right side - links */}
                <ul className="flex items-center gap-4">
                    <li>
                        <Link className="px-4" href="/">Home</Link>
                    </li>
                    <li>
                        <Link className="px-4" href="/ideas">Ideas</Link>
                    </li>
                    <li>
                        <Link className="px-4" href="/pantry">Pantry</Link>
                    </li>
                </ul>
            </nav>
        </header>
    )
}
