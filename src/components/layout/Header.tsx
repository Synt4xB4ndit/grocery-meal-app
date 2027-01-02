import Link from 'next/link';

export default function Header() {
    return (
        <header className="w-full border-b bg-sky-400/80 backdrop-blur sticky top-0 z-50">
            <nav className="max-w-5xl mx-auto flex items-center justify-between px-4 py-3">
                
                {/* Logo */}

                <Link 
                    href="/"
                    className="text-xl font-bold text-green-300 tracking-tight">
                        Meal Ideas
                    </Link>

                {/* Links */}

                {/* right side - links */}
                <ul className="flex items-center gap-6 text-sm font-medium text-green-300">
                    <li>
                        <Link className="px-4 hover:text-yellow-300 transition" href="/">Home</Link>
                    </li>
                    <li>
                        <Link className="px-4 hover:text-yellow-300 transition" href="/ideas">Ideas</Link>
                    </li>
                    <li>
                        <Link className="px-4 hover:text-yellow-300" href="/pantry">Pantry</Link>
                    </li>
                </ul>
            </nav>
        </header>
    )
}
