# IT Super League

IT Super League — The Ultimate Football Auction Experience with FIFA-style card reveals.

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS 4
- **Database**: SQLite + Prisma ORM
- **State Management**: Zustand
- **Animations**: Framer Motion, GSAP
- **Sound**: Howler.js
- **Icons**: Lucide React

## Setup

```bash
# Install dependencies
npm install

# Generate Prisma client
npx prisma generate

# Push database schema
npx prisma db push

# Seed sample data
npx prisma db seed

# Start development server
npm run dev
```

The app will be available at `http://localhost:3000`.

## Folder Structure

```
src/
├── app/                  # Next.js App Router pages
│   ├── admin/            # Admin panel pages
│   ├── api/              # API routes
│   ├── auction/          # Live auction page
│   ├── gallery/          # Player gallery
│   └── teams/            # Team dashboard
├── components/           # React components
│   ├── auction/          # Auction-specific components
│   ├── cards/            # FIFA-style card components
│   ├── layout/           # Layout components (Navbar)
│   ├── teams/            # Team components
│   └── ui/               # UI utilities (Toast, Skeleton)
├── lib/                  # Utilities and helpers
│   ├── sounds.ts         # Sound manager
│   └── useSound.ts       # Sound hook
├── store/                # Zustand stores
│   ├── auctionStore.ts   # Auction state
│   └── toastStore.ts     # Toast notifications
└── types/                # TypeScript types
```

## Adding Players

1. Go to `/admin/players`
2. Click "Add Player"
3. Fill in player details (name, position, rating, etc.)
4. Upload a card image or leave blank for auto-generation

Or add via seed file:
```ts
// prisma/seed.ts
await prisma.player.create({
  data: {
    name: "Player Name",
    position: "ST",
    overallRating: 90,
    basePrice: 500,
    cardType: "GOLD",
    status: "UPCOMING",
    revealOrder: 1
  }
});
```

## Adding Sound Effects

Replace placeholder files in `public/sounds/` with real audio:

| File | Description |
|------|-------------|
| `card-flip.mp3` | Card flip whoosh |
| `reveal-whoosh.mp3` | Player reveal effect |
| `bid-ding.mp3` | Bid placed ding |
| `timer-tick.mp3` | Timer countdown tick |
| `timer-urgent.mp3` | Last 5 seconds alarm |
| `sold-stamp.mp3` | Sold stamp effect |
| `crowd-cheer.mp3` | Crowd celebration |
| `unsold-crack.mp3` | Unsold glass crack |
| `ambient-crowd.mp3` | Background ambience |

**Free sound sources:**
- [freesound.org](https://freesound.org)
- [mixkit.co](https://mixkit.co)
- [pixabay.com/sound-effects](https://pixabay.com/sound-effects)

## Running an Auction

1. **Setup Teams**: Go to `/admin/teams` and create teams with budgets
2. **Add Players**: Ensure players exist with `UPCOMING` status
3. **Open Auction**: Navigate to `/auction`
4. **Control Panel**: Use `/admin/auction-control` to manage:
   - Reveal next player
   - Pause/resume timer
   - Force unsold
   - Manual assignments
   - Reorder reveal queue
5. **Bidding**: Teams click their button to bid on shown player
6. **Resolution**: Player is sold to highest bidder or marked unsold
7. **Continue**: Reveal next player until all are auctioned

## Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
```

## License

MIT
