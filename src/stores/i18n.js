import { computed, reactive, ref, watch } from 'vue'

const LOCALE_STORAGE_KEY = 'bistro-order-locale'
const CACHE_STORAGE_KEY = 'bistro-order-gtranslate-cache-v1'

const messages = {
  en: {
    // Brand & Nav
    'brand.tagline': 'Kitchen & Table',
    'brand.footerTagline': 'Fresh Seasonal Dining',
    'nav.home': 'Home',
    'nav.menu': 'Our Menu',
    'nav.orders': 'My Orders',
    'nav.contact': 'Contact',
    'nav.cart': 'Cart',
    'nav.signIn': 'Sign in',
    'nav.signInAccount': 'Sign in to Account',
    'nav.openMenu': 'Open menu',
    'nav.closeMenu': 'Close menu',

    // Language
    'lang.label': 'Language',
    'lang.english': 'English (US)',
    'lang.khmer': 'ភាសាខ្មែរ (KH)',
    'lang.translating': 'Translating…',

    // Footer
    'footer.description': 'Seasonal plates, warm hospitality, and fast table-to-kitchen ordering built for memorable meals together.',
    'footer.badge': 'Made fresh every day',
    'footer.explore': 'Explore',
    'footer.hours': 'Opening Hours',
    'footer.monFri': 'Monday – Friday',
    'footer.satSun': 'Saturday – Sunday',
    'footer.visit': 'Visit & Contact',
    'footer.address': '123 Garden Avenue, City Center',
    'footer.yourCart': 'Your Cart',
    'footer.contactUs': 'Contact Us',
    'footer.rights': 'Bistro.Order — Restaurant Ordering System. All rights reserved.',
    'footer.support': 'Support',
    'footer.menuShort': 'Menu',
    'footer.ordersShort': 'Orders',

    // Home Hero
    'home.badge': 'Fresh From Our Kitchen',
    'home.liveApi': 'Live API Menu',
    'home.curated': 'Curated Menu',
    'home.heroTitle1': 'Gather around',
    'home.heroTitle2': 'something',
    'home.heroHighlight': 'unforgettable.',
    'home.heroDesc': 'Crafted with seasonal ingredients, bold flavors, and effortless digital ordering. Browse our live menu, pick your favorites, and enjoy every bite.',
    'home.exploreMenu': 'Explore Full Menu',
    'home.browsePicks': "Browse Today's Picks",
    'home.freshDishes': 'Fresh Dishes',
    'home.freshlyPrepped': 'Freshly Prepped',
    'home.daily': 'Daily',
    'home.categories': 'Categories',
    'home.seasonalMenu': 'Seasonal Menu',
    'home.avgPrepTime': 'Avg Prep Time',
    'home.min': 'min',
    'home.chefsFeature': "Chef's Feature",
    'home.heroDishName': 'Herb-Crusted Salmon',
    'home.heroDishRisotto': 'Truffle Mushroom Risotto',
    'home.heroDishSteak': 'Wood-Fired Ribeye Platter',
    'home.guestRating': '4.9 / 5 Guest Rating',
    'home.madeFreshToOrder': 'Made fresh to order',

    // Home Highlights
    'highlight.1.title': 'Seasonal Ingredients',
    'highlight.1.desc': 'Handpicked fresh produce and quality cuts prepared daily in our kitchen.',
    'highlight.2.title': 'Fast Kitchen Sync',
    'highlight.2.desc': 'Orders go straight to the kitchen display for hot, on-time serving.',
    'highlight.3.title': 'Effortless Ordering',
    'highlight.3.desc': 'Browse live availability, customize your cart, and track every order.',

    // Home Featured Menu
    'home.featuredEyebrow': 'Curated From Our Live Kitchen',
    'home.featuredTitle': 'Signature dishes made for sharing.',
    'home.featuredDesc': 'Explore dishes loaded directly from our restaurant menu API. Filter by category or add straight to your cart.',
    'home.refresh': 'Refresh',
    'home.syncing': 'Syncing…',
    'home.fullMenu': 'Full Menu',
    'home.retryApi': 'Retry API',
    'home.starterFallback': 'Showing available starter menu items.',
    'home.all': 'All',
    'home.searchPlaceholder': 'Search dishes, ingredients…',
    'home.popular': 'Popular',
    'home.add': 'Add',
    'home.added': 'Added',
    'home.unavailable': 'Unavailable',
    'home.soldOut': 'Sold Out',
    'home.noMatchTitle': 'No dishes match your filter',
    'home.noMatchDesc': 'Try switching to another category or clearing your search to view our complete kitchen menu.',
    'home.showAllDishes': 'Show all dishes',
    'home.viewAllCount': 'View all {count} dishes',
    'home.defaultDishDesc': 'Thoughtfully prepared to order with fresh, seasonal ingredients.',

    // Home Steps
    'steps.eyebrow': 'Simple & Seamless',
    'steps.title': 'How ordering works',
    'steps.1.title': 'Explore Live Menu',
    'steps.1.desc': 'Browse dishes synced straight from the restaurant kitchen with real prices and availability.',
    'steps.2.title': 'Build Your Order',
    'steps.2.desc': 'Add your favorites to the cart, adjust quantities effortlessly, and review your order summary.',
    'steps.3.title': 'Fresh From Kitchen',
    'steps.3.desc': 'Our chefs receive your order immediately and prepare every dish fresh for your table.',

    // Home CTA Banner
    'cta.eyebrow': 'Good Food · Good Company',
    'cta.title1': 'There’s always a place',
    'cta.title2': 'waiting for you here.',
    'cta.desc': 'Ready to order? Dive into our full menu or reach out to our team for table questions and special requests.',
    'cta.orderNow': 'Order Now',

    // Menu Page
    'menu.eyebrow': 'Straight From Our Kitchen',
    'menu.title': 'Our menu',
    'menu.desc': 'Seasonal ingredients, thoughtful cooking, and a little something for everyone. Live availability synced from our kitchen API.',
    'menu.refreshMenu': 'Refresh menu',
    'menu.tryAgain': 'Try again',
    'menu.searchPlaceholder': 'Search dishes, flavors…',
    'menu.showing': 'Showing',
    'menu.dish': 'dish',
    'menu.dishes': 'dishes',
    'menu.in': 'in',
    'menu.resetFilters': 'Reset filters',
    'menu.clearFilters': 'Clear filters',
    'menu.emptySearchTitle': 'Nothing on the menu by that name.',
    'menu.emptySearchDesc': 'Try another dish name or clear your search filter.',
    'menu.emptyTitle': 'We’re preparing something delicious.',
    'menu.emptyDesc': 'Check back soon for our seasonal menu.',

    // Menu Detail Page
    'detail.notFoundTitle': 'Dish not found',
    'detail.backToMenu': 'Back to menu',
    'detail.backToFullMenu': 'Back to the full menu',
    'detail.currentlyUnavailable': 'Currently Unavailable',
    'detail.currentlyUnavailableMsg': 'This dish is currently unavailable. Please check back later.',
    'detail.preparedFresh': 'Prepared fresh to order',
    'detail.readyIn': 'Ready in ~{min} min',
    'detail.addToCart': 'Add to cart',
    'detail.addedToCart': 'Added to cart',
    'detail.kitchenSpecial': 'From Our Kitchen',
    'detail.defaultDesc': 'Prepared fresh to order with thoughtfully sourced, seasonal ingredients.',

    // Cart Page
    'cart.eyebrow': 'Your Gathering',
    'cart.title': 'Your cart',
    'cart.desc': 'Review your selected dishes and adjust quantities before sending your order to the kitchen.',
    'cart.emptyTitle': 'Your cart is taking a little breather.',
    'cart.emptyDesc': 'Explore our seasonal menu, find something you love, and we’ll keep it right here for you.',
    'cart.item': 'item',
    'cart.items': 'items',
    'cart.inCart': 'in cart',
    'cart.clearCart': 'Clear cart',
    'cart.each': 'each',
    'cart.remove': 'Remove',
    'cart.addSomethingElse': 'Add something else',
    'cart.summaryEyebrow': 'At a Glance',
    'cart.summaryTitle': 'Order summary',
    'cart.subtotal': 'Subtotal',
    'cart.service': 'Service',
    'cart.atTable': 'At the table',
    'cart.total': 'Total',
    'cart.checkoutBtn': 'Continue to checkout',
    'cart.taxNote': 'Final amount may include applicable taxes.',

    // Checkout Page
    'checkout.eyebrow': 'Almost Time To Eat',
    'checkout.title': 'Checkout',
    'checkout.desc': 'Tell us a little about your visit and we’ll send your order straight to our kitchen.',
    'checkout.emptyTitle': 'Nothing to check out yet.',
    'checkout.emptyDesc': 'Your cart is empty. Browse our menu and pick something delicious first.',
    'checkout.sessionTitle': 'Your dining session',
    'checkout.sessionDesc': 'Enter the session ID given to you by restaurant staff to link this order to your table.',
    'checkout.sessionIdLabel': 'Dining Session ID',
    'checkout.sessionPlaceholder': 'e.g. 12',
    'checkout.notesLabel': 'Special requests',
    'checkout.optional': '(optional)',
    'checkout.notesPlaceholder': 'Allergies, dietary notes, or kitchen requests…',
    'checkout.placeOrder': 'Place my order',
    'checkout.placingOrder': 'Placing your order…',
    'checkout.backToCart': 'Back to cart',
    'checkout.orderEyebrow': 'Your Order',
    'checkout.onTable': 'On the table',
    'checkout.taxService': 'Tax & service',
    'checkout.includedPayment': 'Included at payment',
    'checkout.dueRestaurant': 'Due at restaurant',
    'checkout.freshNote': 'Prepared fresh when your order is received',

    // My Orders Page
    'orders.eyebrow': 'Keep An Eye On The Good Stuff',
    'orders.title': 'My orders',
    'orders.desc': 'Track your recent restaurant orders and kitchen status, all in one place.',
    'orders.orderAgain': 'Order again',
    'orders.placedTitle': 'Your order is in the kitchen.',
    'orders.placedDesc': 'Thanks for gathering with us. We’ll have it freshly prepared soon.',
    'orders.order': 'Order',
    'orders.more': 'more',
    'orders.detailsUnavailable': 'Order details unavailable',
    'orders.note': 'Note:',
    'orders.emptyTitle': 'Your story with us starts here.',
    'orders.emptyDesc': 'You don’t have any orders yet. Explore our fresh menu and find something to love.',
    'orders.recentlyPlaced': 'Recently placed',
    'status.pending': 'Pending',
    'status.preparing': 'Preparing',
    'status.inKitchen': 'In Kitchen',
    'status.cooking': 'Cooking',
    'status.ready': 'Ready',
    'status.served': 'Served',
    'status.completed': 'Completed',
    'status.delivered': 'Delivered',
    'status.cancelled': 'Cancelled',
    'status.rejected': 'Rejected',
    'kitchen.dashboard': 'Dashboard',
    'kitchen.allOrders': 'All Orders',
    'kitchen.pending': 'Pending',
    'kitchen.preparing': 'Preparing',
    'kitchen.ready': 'Ready',
    'kitchen.history': 'Order History',
    'kitchen.settings': 'Settings',
    'kitchen.menu': 'Kitchen Menu',
    'kitchen.title': 'Kitchen Management',
    'kitchen.subtitle': 'Manage food orders',
    'kitchen.notifications': 'Notifications',
    'kitchen.newOrder': 'New Order',
    'kitchen.manageOrders': 'Manage food orders in the kitchen',
    'kitchen.search': 'Search Order ID or dish name...',
    'kitchen.found': 'Found {count} orders',
    'kitchen.orderId': 'Order ID',
    'kitchen.table': 'Table',
    'kitchen.menuItems': 'Menu Items',
    'kitchen.details': 'Details',
    'kitchen.staff': 'Kitchen Staff',

    // Contact Page
    'contact.eyebrow': 'We’re Here To Help',
    'contact.title': 'Contact us',
    'contact.desc': 'Questions about our menu, your table, or an order? Send us a note and our restaurant team will get right back to you.',
    'contact.letsTalk': 'Let’s talk',
    'contact.infoDesc': 'We’re always happy to help with menu questions, dining reservations, special dietary needs, or feedback about your visit.',
    'contact.location': 'Location',
    'contact.phone': 'Phone',
    'contact.email': 'Email',
    'contact.openingHours': 'Opening Hours',
    'contact.hoursCompact': 'Mon–Fri: 10 AM – 10 PM · Sat–Sun: 9 AM – 11 PM',
    'contact.directTitle': 'Direct to our team',
    'contact.directDesc': 'Your message is delivered directly to the restaurant admin inbox for a fast response.',
    'contact.nameLabel': 'Your name',
    'contact.namePlaceholder': 'Jane Doe',
    'contact.emailLabel': 'Email address',
    'contact.emailPlaceholder': 'you@example.com',
    'contact.subjectLabel': 'Subject',
    'contact.subjectPlaceholder': 'How can we help?',
    'contact.messageLabel': 'Message',
    'contact.messagePlaceholder': 'Write your message here…',
    'contact.sendBtn': 'Send message',
    'contact.sendingBtn': 'Sending message…',
    'contact.sentFallback': 'Your message has been sent. We’ll be in touch soon.',

    // Auth (Login, Register, Forgot Password)
    'auth.brandName': 'Bistro.Order',
    'auth.guestAccess': 'Guest Access',
    'auth.loginHeroTitle1': 'Your next meal',
    'auth.loginHeroTitle2': 'starts',
    'auth.loginHeroHighlight': 'right here.',
    'auth.loginHeroDesc': 'Sign in to browse the menu, check table availability, and continue your visit.',
    'auth.registerHeroTitle1': 'Come on in.',
    'auth.registerHeroHighlight': 'Your table',
    'auth.registerHeroTitle2': 'is waiting.',
    'auth.registerHeroDesc': 'Create an account to browse the menu, check table availability, and make your next visit simple.',
    'auth.heroFeature1': 'Fresh seasonal dishes',
    'auth.heroFeature2': 'Fast table ordering',
    'auth.heroFeature3': 'Live kitchen updates',
    'auth.footerTag': 'Menu · Tables · Your Restaurant',
    'auth.guestAccount': 'Guest Account',
    'auth.welcomeBack': 'Welcome back',
    'auth.signInSubtitle': 'Sign in to continue to the restaurant.',
    'auth.usernameOrEmail': 'Username or email',
    'auth.usernamePlaceholder': 'Your username or email',
    'auth.password': 'Password',
    'auth.forgotPassword': 'Forgot password?',
    'auth.passwordPlaceholder': 'Enter your password',
    'auth.keepSignedIn': 'Keep me signed in',
    'auth.signInBtn': 'Sign in',
    'auth.signingInBtn': 'Signing you in…',
    'auth.orContinueWith': 'Or continue with',
    'auth.googleNotConfigured': 'Google sign-in is not configured.',
    'auth.newGuest': 'New guest?',
    'auth.createAccountLink': 'Create an account',
    'auth.nextMealNote': 'Your next meal is just a few steps away.',
    'auth.backHome': 'Back to Home',
    'auth.needHand': 'Need a hand?',
    'auth.createAccountTitle': 'Create account',
    'auth.createAccountSubtitle': 'Set up your guest account to get started.',
    'auth.yourName': 'Your name',
    'auth.namePlaceholder': 'How should we call you?',
    'auth.emailAddress': 'Email address',
    'auth.emailPlaceholder': 'you@example.com',
    'auth.createPassword': 'Create a password',
    'auth.min8Chars': 'At least 8 characters',
    'auth.confirmPassword': 'Confirm password',
    'auth.confirmPlaceholder': 'Type it one more time',
    'auth.agreePrefix': 'I agree to the',
    'auth.terms': 'Terms',
    'auth.and': 'and',
    'auth.privacy': 'Privacy Policy',
    'auth.createAccountBtn': 'Create account',
    'auth.creatingAccountBtn': 'Setting your place…',
    'auth.alreadyRegistered': 'Already registered?',
    'auth.passwordMismatch': 'Those passwords don’t match yet.',
    'auth.acceptTermsError': 'Please agree to the terms to create your account.',
    'auth.accountRecovery': 'Account Recovery',
    'auth.forgotTitle': 'Forgot your password?',
    'auth.resetTitle': 'Choose a new password',
    'auth.forgotIntro': 'Enter the email address on your account and we’ll send you a verification code.',
    'auth.resetIntro': 'Enter the six-digit code sent to your email and choose a new password.',
    'auth.sendCodeBtn': 'Send verification code',
    'auth.sendingCodeBtn': 'Sending…',
    'auth.verificationCode': 'Verification code',
    'auth.codePlaceholder': '6-digit code',
    'auth.newPassword': 'New password',
    'auth.confirmNewPassword': 'Confirm new password',
    'auth.confirmAgainPlaceholder': 'Enter it again',
    'auth.resetBtn': 'Reset password',
    'auth.resettingBtn': 'Resetting…',
    'auth.sendNewCode': 'Send a new code',
    'auth.backToSignIn': 'Back to sign in',
    'auth.codeSentFallback': 'If an account with that email exists, a verification code has been sent.',
    'auth.resetSuccessFallback': 'Password reset successful. You can sign in now.',

    // Admin Panel
    'admin.panel': 'Admin Panel',
    'admin.liveOperations': 'LIVE OPERATIONS · FLOOR ACTIVE',
    'admin.searchPlaceholder': 'Search orders, tables, items...',
    'admin.logout': 'Logout',
    'admin.signOut': 'Sign out',
    'admin.editProfile': 'Edit Profile',
    'admin.nav.dashboard': 'Dashboard',
    'admin.nav.users': 'Users',
    'admin.nav.categories': 'Categories',
    'admin.nav.menu': 'Menu',
    'admin.nav.addresses': 'Addresses',
    'admin.nav.tables': 'Tables',
    'admin.nav.orders': 'Orders',
    'admin.nav.contacts': 'Contacts',
    'admin.nav.reports': 'Reports',
    'admin.nav.analytics': 'Analytics',
    'admin.nav.auditLogs': 'Audit Logs',
    'admin.nav.export': 'Export Data',
    'admin.nav.settings': 'Settings',
    'admin.nav.backup': 'Backup Data',
    'admin.dashboard.title': 'Dashboard Overview',
    'admin.dashboard.subtitle': 'Grand Central Bistro',
    'admin.dashboard.period.today': 'Today',
    'admin.dashboard.period.week': 'This Week',
    'admin.dashboard.period.month': 'This Month',
    'admin.dashboard.quickExport': 'Quick Export',
    'admin.dashboard.grossSales': 'Gross Sales',
    'admin.dashboard.totalTickets': 'Total Tickets',
    'admin.dashboard.totalGuests': 'Total Guests',
    'admin.dashboard.staff': 'Floor & Kitchen Staff',
    'admin.dashboard.revenueTitle': 'Daily Revenue Velocity',
    'admin.dashboard.revenueSubtitle': 'Aggregated hourly checkout velocity & peak banquet turn rates',
    'admin.dashboard.revenue': 'Revenue',
    'admin.dashboard.averageTarget': 'Average Target',
    'admin.dashboard.channelTitle': 'Channel Distribution',
    'admin.dashboard.channelSubtitle': 'Customer dining flow breakdown',
    'admin.dashboard.weekly': 'Weekly',
    'admin.dashboard.totalOrders': 'TOTAL ORDERS',
    'admin.dashboard.recentOrders': 'Recent Live Orders',
    'admin.dashboard.activeFloor': 'Active Floor',
    'admin.dashboard.viewAll': 'View All',
    'admin.dashboard.floorPace': 'Floor & Kitchen Pace',
    'admin.dashboard.topItems': 'Top Menu Performers',
    'admin.dashboard.manageInventory': 'Manage Menu Inventory',
    'admin.dashboard.notifications': 'Order updates',
    'admin.dashboard.notificationsSub': 'Recent activity from your orders',
    'admin.dashboard.notificationsEmpty': "You're all caught up.",
    'admin.page.users.title': 'Users',
    'admin.page.users.desc': 'Manage your restaurant team, roles, and shift access.',
    'admin.page.categories.title': 'Categories',
    'admin.page.categories.desc': 'Organize your menu into clean, easy-to-browse categories.',
    'admin.page.menu.title': 'Menu',
    'admin.page.menu.desc': 'Keep your menu items, pricing, and availability up to date.',
    'admin.page.tables.title': 'Tables',
    'admin.page.tables.desc': 'See floor availability and update table assignments.',
    'admin.page.orders.title': 'Orders',
    'admin.page.orders.desc': 'Review guest orders and keep the kitchen moving.',
    'admin.page.reports.title': 'Reports',
    'admin.page.reports.desc': 'Review sales performance for your restaurant.',
    'admin.page.analytics.title': 'Analytics',
    'admin.page.analytics.desc': 'Understand service patterns and guest behavior.',
    'admin.page.export.title': 'Export Data',
    'admin.page.export.desc': 'Download restaurant records for your selected date range.',
    'admin.page.settings.title': 'Settings',
    'admin.page.settings.desc': 'Manage restaurant details and service preferences.',
    'admin.page.backup.title': 'Backup Data',
    'admin.page.backup.desc': 'Create and restore local data backups.',
    'admin.page.contacts.title': 'Contacts',
    'admin.page.contacts.desc': 'Read guest messages and follow up with your customers.',
  },

  km: {
    // Brand & Nav
    'brand.tagline': 'ផ្ទះបាយ និង តុអាហារ',
    'brand.footerTagline': 'អាហារស្រស់តាមរដូវកាល',
    'nav.home': 'ទំព័រដើម',
    'nav.menu': 'មុខម្ហូប',
    'nav.orders': 'ការកុម្ម៉ង់ខ្ញុំ',
    'nav.contact': 'ទំនាក់ទំនង',
    'nav.cart': 'កន្ត្រក',
    'nav.signIn': 'ចូលគណនី',
    'nav.signInAccount': 'ចូលគណនីរបស់អ្នក',
    'nav.openMenu': 'បើកម៉ឺនុយ',
    'nav.closeMenu': 'បិទម៉ឺនុយ',

    // Language
    'lang.label': 'ភាសា',
    'lang.english': 'English (US)',
    'lang.khmer': 'ភាសាខ្មែរ (KH)',
    'lang.translating': 'កំពុងបកប្រែ…',

    // Footer
    'footer.description': 'ម្ហូបស្រស់តាមរដូវកាល សេវាកម្មរាក់ទាក់ និងប្រព័ន្ធកុម្ម៉ង់រហ័សពីតុទៅផ្ទះបាយ សម្រាប់ពេលវេលាដ៏ពិសេសជាមួយគ្នា។',
    'footer.badge': 'ចម្អិនស្រស់ៗជារៀងរាល់ថ្ងៃ',
    'footer.explore': 'រុករក',
    'footer.hours': 'ម៉ោងបើកដំណើរការ',
    'footer.monFri': 'ច័ន្ទ – សុក្រ',
    'footer.satSun': 'សៅរ៍ – អាទិត្យ',
    'footer.visit': 'ទីតាំង និង ទំនាក់ទំនង',
    'footer.address': 'ផ្ទះលេខ ១២៣ មហាវិថីសួនច្បារ កណ្តាលក្រុង',
    'footer.yourCart': 'កន្ត្រករបស់អ្នក',
    'footer.contactUs': 'ទាក់ទងមកយើង',
    'footer.rights': 'Bistro.Order — ប្រព័ន្ធកុម្ម៉ង់អាហារភោជនីយដ្ឋាន។ រក្សាសិទ្ធិគ្រប់យ៉ាង។',
    'footer.support': 'ជំនួយ',
    'footer.menuShort': 'មុខម្ហូប',
    'footer.ordersShort': 'ការកុម្ម៉ង់',

    // Home Hero
    'home.badge': 'ស្រស់ៗពីផ្ទះបាយរបស់យើង',
    'home.liveApi': 'ម៉ឺនុយផ្ទាល់ពី API',
    'home.curated': 'ម៉ឺនុយជ្រើសរើសពិសេស',
    'home.heroTitle1': 'ជួបជុំគ្នាជាមួយ',
    'home.heroTitle2': 'រសជាតិដ៏',
    'home.heroHighlight': 'មិនអាចបំភ្លេចបាន។',
    'home.heroDesc': 'ចម្អិនដោយគ្រឿងផ្សំស្រស់តាមរដូវកាល រសជាតិឈ្ងុយឆ្ងាញ់ និងការកុម្ម៉ង់តាមឌីជីថលយ៉ាងងាយស្រួល។ រកមើលម៉ឺនុយផ្ទាល់ និងរីករាយគ្រប់ម៉ាត់។',
    'home.exploreMenu': 'មើលមុខម្ហូបទាំងអស់',
    'home.browsePicks': 'មើលមុខម្ហូបណែនាំថ្ងៃនេះ',
    'home.freshDishes': 'មុខម្ហូបស្រស់',
    'home.freshlyPrepped': 'ចម្អិនស្រស់ៗ',
    'home.daily': 'រាល់ថ្ងៃ',
    'home.categories': 'ប្រភេទ',
    'home.seasonalMenu': 'ម៉ឺនុយតាមរដូវ',
    'home.avgPrepTime': 'ពេលរៀបចំមធ្យម',
    'home.min': 'នាទី',
    'home.chefsFeature': 'មុខម្ហូបពិសេសរបស់ចុងភៅ',
    'home.heroDishName': 'សាលម៉ុនដុតរុក្ខជាតិក្រអូប',
    'home.heroDishRisotto': 'រីសូតូផ្សិតត្រាហ្វល',
    'home.heroDishSteak': 'សាច់គោអាំងរសជាតិពិសេស',
    'home.guestRating': '4.9 / 5 ការវាយតម្លៃភ្ញៀវ',
    'home.madeFreshToOrder': 'ចម្អិនស្រស់ៗតាមការកុម្ម៉ង់',

    // Home Highlights
    'highlight.1.title': 'គ្រឿងផ្សំស្រស់តាមរដូវ',
    'highlight.1.desc': 'បន្លែស្រស់ និងសាច់មានគុណភាពល្អ រៀបចំថ្មីៗជារៀងរាល់ថ្ងៃក្នុងផ្ទះបាយ។',
    'highlight.2.title': 'ភ្ជាប់ទៅផ្ទះបាយរហ័ស',
    'highlight.2.desc': 'ការកុម្ម៉ង់ត្រូវបានបញ្ជូនទៅផ្ទះបាយភ្លាមៗ ដើម្បីបម្រើក្តៅៗទាន់ពេល។',
    'highlight.3.title': 'ការកុម្ម៉ង់ងាយស្រួល',
    'highlight.3.desc': 'ពិនិត្យមុខម្ហូបដែលមាន កែតម្រូវកន្ត្រក និងតាមដានរាល់ការកុម្ម៉ង់បានគ្រប់ពេល។',

    // Home Featured Menu
    'home.featuredEyebrow': 'ជ្រើសរើសពីផ្ទះបាយផ្ទាល់',
    'home.featuredTitle': 'មុខម្ហូបពិសេសសម្រាប់ចែករំលែក។',
    'home.featuredDesc': 'រកមើលមុខម្ហូបដែលទាញផ្ទាល់ពី API ភោជនីយដ្ឋាន។ ច្រោះតាមប្រភេទ ឬបន្ថែមចូលកន្ត្រកភ្លាមៗ។',
    'home.refresh': 'ផ្ទុកឡើងវិញ',
    'home.syncing': 'កំពុងធ្វើសមកាលកម្ម…',
    'home.fullMenu': 'ម៉ឺនុយពេញ',
    'home.retryApi': 'ព្យាយាម API ម្ដងទៀត',
    'home.starterFallback': 'កំពុងបង្ហាញមុខម្ហូបគំរូដែលមាន។',
    'home.all': 'ទាំងអស់',
    'home.searchPlaceholder': 'ស្វែងរកមុខម្ហូប គ្រឿងផ្សំ…',
    'home.popular': 'ពេញនិយម',
    'home.add': 'បន្ថែម',
    'home.added': 'បានបន្ថែម',
    'home.unavailable': 'អស់ស្តុក',
    'home.soldOut': 'អស់ស្តុក',
    'home.noMatchTitle': 'រកមិនឃើញមុខម្ហូបដែលត្រូវគ្នាទេ',
    'home.noMatchDesc': 'សូមសាកល្បងប្តូរប្រភេទ ឬសម្អាតការស្វែងរក ដើម្បីមើលមុខម្ហូបទាំងអស់។',
    'home.showAllDishes': 'បង្ហាញមុខម្ហូបទាំងអស់',
    'home.viewAllCount': 'មើលមុខម្ហូបទាំង {count}',
    'home.defaultDishDesc': 'ចម្អិនយ៉ាងផ្ចិតផ្ចង់តាមការកុម្ម៉ង់ ជាមួយគ្រឿងផ្សំស្រស់ៗតាមរដូវ។',

    // Home Steps
    'steps.eyebrow': 'សាមញ្ញ និង រហ័ស',
    'steps.title': 'របៀបកុម្ម៉ង់អាហារ',
    'steps.1.title': 'រកមើលមុខម្ហូបផ្ទាល់',
    'steps.1.desc': 'មើលមុខម្ហូបដែលភ្ជាប់ផ្ទាល់ពីផ្ទះបាយ ជាមួយតម្លៃ និងភាពអាចរកបានពិតប្រាកដ។',
    'steps.2.title': 'រៀបចំការកុម្ម៉ង់',
    'steps.2.desc': 'បន្ថែមមុខម្ហូបដែលអ្នកចូលចិត្តចូលកន្ត្រក កែចំនួន និងពិនិត្យសង្ខេបការកុម្ម៉ង់។',
    'steps.3.title': 'ចម្អិនស្រស់ពីផ្ទះបាយ',
    'steps.3.desc': 'ចុងភៅទទួលការកុម្ម៉ង់ភ្លាមៗ និងចម្អិនស្រស់ៗសម្រាប់តុរបស់អ្នក។',

    // Home CTA Banner
    'cta.eyebrow': 'អាហារឆ្ងាញ់ · មិត្តភាពល្អ',
    'cta.title1': 'តែងតែមានកន្លែងល្អ',
    'cta.title2': 'រង់ចាំអ្នកនៅទីនេះ។',
    'cta.desc': 'រួចរាល់សម្រាប់ការកុម្ម៉ង់ហើយឬនៅ? ចូលមើលម៉ឺនុយពេញ ឬទាក់ទងមកក្រុមការងាររបស់យើង។',
    'cta.orderNow': 'កុម្ម៉ង់ឥឡូវនេះ',

    // Menu Page
    'menu.eyebrow': 'ផ្ទាល់ពីផ្ទះបាយរបស់យើង',
    'menu.title': 'មុខម្ហូបរបស់យើង',
    'menu.desc': 'គ្រឿងផ្សំស្រស់តាមរដូវ ការចម្អិនដោយយកចិត្តទុកដាក់ និងជម្រើសសម្បូរបែបសម្រាប់អ្នកគ្រប់គ្នា។',
    'menu.refreshMenu': 'ផ្ទុកម៉ឺនុយឡើងវិញ',
    'menu.tryAgain': 'ព្យាយាមម្តងទៀត',
    'menu.searchPlaceholder': 'ស្វែងរកមុខម្ហូប រសជាតិ…',
    'menu.showing': 'កំពុងបង្ហាញ',
    'menu.dish': 'មុខម្ហូប',
    'menu.dishes': 'មុខម្ហូប',
    'menu.in': 'ក្នុង',
    'menu.resetFilters': 'កំណត់ឡើងវិញ',
    'menu.clearFilters': 'សម្អាតតម្រង',
    'menu.emptySearchTitle': 'គ្មានមុខម្ហូបដែលមានឈ្មោះនេះទេ។',
    'menu.emptySearchDesc': 'សូមសាកល្បងឈ្មោះផ្សេង ឬសម្អាតការស្វែងរករបស់អ្នក។',
    'menu.emptyTitle': 'យើងកំពុងរៀបចំអាហារដ៏ឆ្ងាញ់ពិសា។',
    'menu.emptyDesc': 'សូមត្រឡប់មកពិនិត្យម៉ឺនុយតាមរដូវរបស់យើងឆាប់ៗនេះ។',

    // Menu Detail Page
    'detail.notFoundTitle': 'រកមិនឃើញមុខម្ហូបនេះទេ',
    'detail.backToMenu': 'ត្រឡប់ទៅម៉ឺនុយ',
    'detail.backToFullMenu': 'ត្រឡប់ទៅម៉ឺនុយពេញ',
    'detail.currentlyUnavailable': 'អស់ស្តុកបច្ចុប្បន្ន',
    'detail.currentlyUnavailableMsg': 'មុខម្ហូបនេះមិនទាន់មាននៅពេលនេះទេ។ សូមពិនិត្យមើលម្តងទៀតពេលក្រោយ។',
    'detail.preparedFresh': 'ចម្អិនស្រស់ៗតាមការកុម្ម៉ង់',
    'detail.readyIn': 'រួចរាល់ក្នុង ~{min} នាទី',
    'detail.addToCart': 'បន្ថែមចូលកន្ត្រក',
    'detail.addedToCart': 'បានបន្ថែមចូលកន្ត្រក',
    'detail.kitchenSpecial': 'ពីផ្ទះបាយរបស់យើង',
    'detail.defaultDesc': 'ចម្អិនស្រស់ៗតាមការកុម្ម៉ង់ ជាមួយគ្រឿងផ្សំស្រស់តាមរដូវកាល។',

    // Cart Page
    'cart.eyebrow': 'ការជួបជុំរបស់អ្នក',
    'cart.title': 'កន្ត្រករបស់អ្នក',
    'cart.desc': 'ពិនិត្យមុខម្ហូបដែលបានជ្រើសរើស និងកែចំនួនមុនពេលបញ្ជូនទៅផ្ទះបាយ។',
    'cart.emptyTitle': 'កន្ត្រករបស់អ្នកនៅទំនេរ។',
    'cart.emptyDesc': 'រកមើលមុខម្ហូបតាមរដូវរបស់យើង ហើយជ្រើសរើសមុខម្ហូបដែលអ្នកចូលចិត្ត។',
    'cart.item': 'មុខ',
    'cart.items': 'មុខ',
    'cart.inCart': 'ក្នុងកន្ត្រក',
    'cart.clearCart': 'សម្អាតកន្ត្រក',
    'cart.each': 'ក្នុងមួយចាន',
    'cart.remove': 'លុបចេញ',
    'cart.addSomethingElse': 'បន្ថែមមុខម្ហូបផ្សេងទៀត',
    'cart.summaryEyebrow': 'សង្ខេប',
    'cart.summaryTitle': 'សង្ខេបការកុម្ម៉ង់',
    'cart.subtotal': 'សរុបរង',
    'cart.service': 'សេវាកម្ម',
    'cart.atTable': 'បម្រើនៅតុ',
    'cart.total': 'សរុប',
    'cart.checkoutBtn': 'បន្តទៅការទូទាត់',
    'cart.taxNote': 'ចំនួនទឹកប្រាក់ចុងក្រោយអាចរួមបញ្ចូលពន្ធដែលពាក់ព័ន្ធ។',

    // Checkout Page
    'checkout.eyebrow': 'ជិតដល់ពេលញ៉ាំហើយ',
    'checkout.title': 'ទូទាត់ការកុម្ម៉ង់',
    'checkout.desc': 'បំពេញព័ត៌មានតុរបស់អ្នក ហើយយើងនឹងបញ្ជូនការកុម្ម៉ង់ទៅផ្ទះបាយភ្លាមៗ។',
    'checkout.emptyTitle': 'មិនទាន់មានអ្វីត្រូវទូទាត់ទេ។',
    'checkout.emptyDesc': 'កន្ត្រករបស់អ្នកទំនេរ។ សូមជ្រើសរើសមុខម្ហូបជាមុនសិន។',
    'checkout.sessionTitle': 'វគ្គទទួលទានអាហាររបស់អ្នក',
    'checkout.sessionDesc': 'បញ្ចូលលេខសម្គាល់វគ្គ (Session ID) ដែលបុគ្គលិកផ្តល់ឱ្យ ដើម្បីភ្ជាប់ទៅតុរបស់អ្នក។',
    'checkout.sessionIdLabel': 'លេខសម្គាល់វគ្គ (Dining Session ID)',
    'checkout.sessionPlaceholder': 'ឧ. 12',
    'checkout.notesLabel': 'សំណើពិសេស',
    'checkout.optional': '(ស្រេចចិត្ត)',
    'checkout.notesPlaceholder': 'ប្រតិកម្មអាហារ ឬសំណើពិសេសទៅផ្ទះបាយ…',
    'checkout.placeOrder': 'បញ្ជូនការកុម្ម៉ង់',
    'checkout.placingOrder': 'កំពុងបញ្ជូនការកុម្ម៉ង់…',
    'checkout.backToCart': 'ត្រឡប់ទៅកន្ត្រក',
    'checkout.orderEyebrow': 'ការកុម្ម៉ង់របស់អ្នក',
    'checkout.onTable': 'នៅលើតុ',
    'checkout.taxService': 'ពន្ធ និង សេវាកម្ម',
    'checkout.includedPayment': 'រួមបញ្ចូលពេលទូទាត់',
    'checkout.dueRestaurant': 'ត្រូវបង់នៅភោជនីយដ្ឋាន',
    'checkout.freshNote': 'ចម្អិនស្រស់ៗពេលទទួលបានការកុម្ម៉ង់',

    // My Orders Page
    'orders.eyebrow': 'តាមដានអាហាររបស់អ្នក',
    'orders.title': 'ការកុម្ម៉ង់របស់ខ្ញុំ',
    'orders.desc': 'តាមដានការកុម្ម៉ង់ថ្មីៗ និងស្ថានភាពចម្អិនក្នុងផ្ទះបាយនៅកន្លែងតែមួយ។',
    'orders.orderAgain': 'កុម្ម៉ង់ម្តងទៀត',
    'orders.placedTitle': 'ការកុម្ម៉ង់របស់អ្នកត្រូវបានបញ្ជូនទៅផ្ទះបាយហើយ។',
    'orders.placedDesc': 'អរគុណសម្រាប់ការគាំទ្រ។ យើងនឹងរៀបចំជូនយ៉ាងឆាប់រហ័ស។',
    'orders.order': 'ការកុម្ម៉ង់',
    'orders.more': 'ទៀត',
    'orders.detailsUnavailable': 'គ្មានព័ត៌មានលម្អិត',
    'orders.note': 'កំណត់ចំណាំ៖',
    'orders.emptyTitle': 'ចាប់ផ្តើមបទពិសោធន៍របស់អ្នកនៅទីនេះ។',
    'orders.emptyDesc': 'អ្នកមិនទាន់មានការកុម្ម៉ង់នៅឡើយទេ។ សូមរកមើលម៉ឺនុយស្រស់ៗរបស់យើង។',
    'orders.recentlyPlaced': 'ទើបកុម្ម៉ង់ថ្មីៗ',
    'status.pending': 'រង់ចាំ',
    'status.preparing': 'កំពុងរៀបចំ',
    'status.inKitchen': 'នៅក្នុងផ្ទះបាយ',
    'status.cooking': 'កំពុងចម្អិន',
    'status.ready': 'រួចរាល់',
    'status.served': 'បានបម្រើ',
    'status.completed': 'បានបញ្ចប់',
    'status.delivered': 'បានប្រគល់ជូន',
    'status.cancelled': 'បានបោះបង់',
    'status.rejected': 'បានបដិសេធ',
    'kitchen.dashboard': 'ទំព័រគ្រប់គ្រង',
    'kitchen.allOrders': 'ការកុម្ម៉ង់ទាំងអស់',
    'kitchen.pending': 'រង់ចាំ',
    'kitchen.preparing': 'កំពុងរៀបចំ',
    'kitchen.ready': 'រួចរាល់',
    'kitchen.history': 'ប្រវត្តិកុម្ម៉ង់',
    'kitchen.settings': 'ការកំណត់',
    'kitchen.menu': 'មុខងារផ្ទះបាយ',
    'kitchen.title': 'ការគ្រប់គ្រងផ្ទះបាយ',
    'kitchen.subtitle': 'គ្រប់គ្រងការកុម្ម៉ង់អាហារ',
    'kitchen.notifications': 'ការជូនដំណឹង',
    'kitchen.newOrder': 'ការកុម្ម៉ង់ថ្មី',
    'kitchen.manageOrders': 'គ្រប់គ្រងការកុម្ម៉ង់អាហារក្នុងផ្ទះបាយ',
    'kitchen.search': 'ស្វែងរកលេខកុម្ម៉ង់ ឬឈ្មោះម្ហូប...',
    'kitchen.found': 'រកឃើញ {count} កុម្ម៉ង់',
    'kitchen.orderId': 'លេខកុម្ម៉ង់',
    'kitchen.table': 'តុ',
    'kitchen.menuItems': 'ម្ហូប',
    'kitchen.details': 'ព័ត៌មានលម្អិត',
    'kitchen.staff': 'បុគ្គលិកផ្ទះបាយ',

    // Contact Page
    'contact.eyebrow': 'យើងត្រៀមខ្លួនជួយអ្នក',
    'contact.title': 'ទំនាក់ទំនងមកយើង',
    'contact.desc': 'មានសំណួរអំពីមុខម្ហូប តុអាហារ ឬការកុម្ម៉ង់? ផ្ញើសារមកយើង ហើយក្រុមការងារនឹងឆ្លើយតបវិញ។',
    'contact.letsTalk': 'ជជែកជាមួយយើង',
    'contact.infoDesc': 'យើងរីករាយជួយអ្នកអំពីមុខម្ហូប ការកក់តុ តម្រូវការអាហារពិសេស ឬមតិយោបល់ផ្សេងៗ។',
    'contact.location': 'ទីតាំង',
    'contact.phone': 'ទូរស័ព្ទ',
    'contact.email': 'អ៊ីមែល',
    'contact.openingHours': 'ម៉ោងបើកដំណើរការ',
    'contact.hoursCompact': 'ច័ន្ទ–សុក្រ៖ ១០ ព្រឹក – ១០ យប់ · សៅរ៍–អាទិត្យ៖ ៩ ព្រឹក – ១១ យប់',
    'contact.directTitle': 'ផ្ទាល់ទៅក្រុមការងារ',
    'contact.directDesc': 'សាររបស់អ្នកត្រូវបានផ្ញើផ្ទាល់ទៅប្រអប់សារអ្នកគ្រប់គ្រងភោជនីយដ្ឋាន។',
    'contact.nameLabel': 'ឈ្មោះរបស់អ្នក',
    'contact.namePlaceholder': 'ឈ្មោះពេញ',
    'contact.emailLabel': 'អ៊ីមែល',
    'contact.emailPlaceholder': 'you@example.com',
    'contact.subjectLabel': 'ប្រធានបទ',
    'contact.subjectPlaceholder': 'តើយើងអាចជួយអ្វីបាន?',
    'contact.messageLabel': 'សារ',
    'contact.messagePlaceholder': 'សរសេរសាររបស់អ្នកនៅទីនេះ…',
    'contact.sendBtn': 'ផ្ញើសារ',
    'contact.sendingBtn': 'កំពុងផ្ញើសារ…',
    'contact.sentFallback': 'សាររបស់អ្នកត្រូវបានផ្ញើដោយជោគជ័យ។ យើងនឹងទាក់ទងវិញឆាប់ៗនេះ។',

    // Auth (Login, Register, Forgot Password)
    'auth.brandName': 'Bistro.Order',
    'auth.guestAccess': 'ច្រកចូលភ្ញៀវ',
    'auth.loginHeroTitle1': 'អាហារបន្ទាប់របស់អ្នក',
    'auth.loginHeroTitle2': 'ចាប់ផ្តើម',
    'auth.loginHeroHighlight': 'នៅទីនេះ។',
    'auth.loginHeroDesc': 'ចូលគណនីដើម្បីមើលមុខម្ហូប ពិនិត្យតុទំនេរ និងបន្តការកុម្ម៉ង់របស់អ្នក។',
    'auth.registerHeroTitle1': 'សូមស្វាគមន៍។',
    'auth.registerHeroHighlight': 'តុរបស់អ្នក',
    'auth.registerHeroTitle2': 'កំពុងរង់ចាំ។',
    'auth.registerHeroDesc': 'បង្កើតគណនីដើម្បីមើលមុខម្ហូប ពិនិត្យតុទំនេរ និងធ្វើឱ្យការទទួលទានអាហារកាន់តែងាយស្រួល។',
    'auth.heroFeature1': 'ម្ហូបស្រស់តាមរដូវកាល',
    'auth.heroFeature2': 'កុម្ម៉ង់នៅតុរហ័ស',
    'auth.heroFeature3': 'តាមដានផ្ទះបាយផ្ទាល់',
    'auth.footerTag': 'មុខម្ហូប · តុអាហារ · ភោជនីយដ្ឋានរបស់អ្នក',
    'auth.guestAccount': 'គណនីភ្ញៀវ',
    'auth.welcomeBack': 'សូមស្វាគមន៍ការត្រឡប់មកវិញ',
    'auth.signInSubtitle': 'ចូលគណនីដើម្បីបន្តទៅកាន់ភោជនីយដ្ឋាន។',
    'auth.usernameOrEmail': 'ឈ្មោះអ្នកប្រើប្រាស់ ឬ អ៊ីមែល',
    'auth.usernamePlaceholder': 'បញ្ចូលឈ្មោះ ឬ អ៊ីមែលរបស់អ្នក',
    'auth.password': 'ពាក្យសម្ងាត់',
    'auth.forgotPassword': 'ភ្លេចពាក្យសម្ងាត់?',
    'auth.passwordPlaceholder': 'បញ្ចូលពាក្យសម្ងាត់របស់អ្នក',
    'auth.keepSignedIn': 'រក្សាការចូលគណនី',
    'auth.signInBtn': 'ចូលគណនី',
    'auth.signingInBtn': 'កំពុងចូលគណនី…',
    'auth.orContinueWith': 'ឬ បន្តជាមួយ',
    'auth.googleNotConfigured': 'ការចូលដោយ Google មិនទាន់បានកំណត់រចនាសម្ព័ន្ធទេ។',
    'auth.newGuest': 'ភ្ញៀវថ្មីមែនទេ?',
    'auth.createAccountLink': 'បង្កើតគណនីថ្មី',
    'auth.nextMealNote': 'អាហារដ៏ឆ្ងាញ់របស់អ្នកនៅជិតបង្កើយនេះឯង។',
    'auth.backHome': 'ត្រឡប់ទៅទំព័រដើម',
    'auth.needHand': 'ត្រូវការជំនួយ?',
    'auth.createAccountTitle': 'បង្កើតគណនី',
    'auth.createAccountSubtitle': 'បង្កើតគណនីភ្ញៀវរបស់អ្នកដើម្បីចាប់ផ្តើម។',
    'auth.yourName': 'ឈ្មោះរបស់អ្នក',
    'auth.namePlaceholder': 'តើយើងគួរហៅអ្នកថាដូចម្តេច?',
    'auth.emailAddress': 'អាសយដ្ឋានអ៊ីមែល',
    'auth.emailPlaceholder': 'you@example.com',
    'auth.createPassword': 'បង្កើតពាក្យសម្ងាត់',
    'auth.min8Chars': 'យ៉ាងតិច 8 តួអក្សរ',
    'auth.confirmPassword': 'បញ្ជាក់ពាក្យសម្ងាត់',
    'auth.confirmPlaceholder': 'វាយបញ្ចូលម្តងទៀត',
    'auth.agreePrefix': 'ខ្ញុំយល់ព្រមតាម',
    'auth.terms': 'លក្ខខណ្ឌប្រើប្រាស់',
    'auth.and': 'និង',
    'auth.privacy': 'គោលការណ៍ឯកជនភាព',
    'auth.createAccountBtn': 'បង្កើតគណនី',
    'auth.creatingAccountBtn': 'កំពុងរៀបចំគណនី…',
    'auth.alreadyRegistered': 'មានគណនីរួចហើយមែនទេ?',
    'auth.passwordMismatch': 'ពាក្យសម្ងាត់ទាំងពីរមិនត្រូវគ្នាទេ។',
    'auth.acceptTermsError': 'សូមយល់ព្រមតាមលក្ខខណ្ឌដើម្បីបង្កើតគណនី។',
    'auth.accountRecovery': 'ស្តារគណនីឡើងវិញ',
    'auth.forgotTitle': 'ភ្លេចពាក្យសម្ងាត់របស់អ្នកមែនទេ?',
    'auth.resetTitle': 'ជ្រើសរើសពាក្យសម្ងាត់ថ្មី',
    'auth.forgotIntro': 'បញ្ចូលអាសយដ្ឋានអ៊ីមែលរបស់អ្នក ហើយយើងនឹងផ្ញើលេខកូដផ្ទៀងផ្ទាត់ជូន។',
    'auth.resetIntro': 'បញ្ចូលលេខកូដ 6 ខ្ទង់ដែលបានផ្ញើទៅអ៊ីមែល និងជ្រើសរើសពាក្យសម្ងាត់ថ្មី។',
    'auth.sendCodeBtn': 'ផ្ញើលេខកូដផ្ទៀងផ្ទាត់',
    'auth.sendingCodeBtn': 'កំពុងផ្ញើ…',
    'auth.verificationCode': 'លេខកូដផ្ទៀងផ្ទាត់',
    'auth.codePlaceholder': 'លេខកូដ 6 ខ្ទង់',
    'auth.newPassword': 'ពាក្យសម្ងាត់ថ្មី',
    'auth.confirmNewPassword': 'បញ្ជាក់ពាក្យសម្ងាត់ថ្មី',
    'auth.confirmAgainPlaceholder': 'បញ្ចូលម្តងទៀត',
    'auth.resetBtn': 'កំណត់ពាក្យសម្ងាត់ឡើងវិញ',
    'auth.resettingBtn': 'កំពុងកំណត់ឡើងវិញ…',
    'auth.sendNewCode': 'ផ្ញើលេខកូដថ្មី',
    'auth.backToSignIn': 'ត្រឡប់ទៅការចូលគណនី',
    'auth.codeSentFallback': 'ប្រសិនបើមានគណនីជាមួយអ៊ីមែលនោះ លេខកូដផ្ទៀងផ្ទាត់ត្រូវបានផ្ញើរួចហើយ។',
    'auth.resetSuccessFallback': 'កំណត់ពាក្យសម្ងាត់ឡើងវិញបានជោគជ័យ។ អ្នកអាចចូលគណនីឥឡូវនេះ។',

    // Admin Panel
    'admin.panel': 'ផ្ទាំងគ្រប់គ្រង',
    'admin.liveOperations': 'ប្រតិបត្តិការផ្ទាល់ · ហាងកំពុងបើក',
    'admin.searchPlaceholder': 'ស្វែងរកការកុម្ម៉ង់ តុ មុខម្ហូប...',
    'admin.logout': 'ចាកចេញ',
    'admin.signOut': 'ចាកចេញ',
    'admin.editProfile': 'កែប្រែព័ត៌មានផ្ទាល់ខ្លួន',
    'admin.nav.dashboard': 'ផ្ទាំងគ្រប់គ្រង',
    'admin.nav.users': 'អ្នកប្រើប្រាស់',
    'admin.nav.categories': 'ប្រភេទមុខម្ហូប',
    'admin.nav.menu': 'មុខម្ហូប',
    'admin.nav.addresses': 'តំបន់អង្គុយ',
    'admin.nav.tables': 'តុអាហារ',
    'admin.nav.orders': 'ការកុម្ម៉ង់',
    'admin.nav.contacts': 'ទំនាក់ទំនង',
    'admin.nav.reports': 'របាយការណ៍',
    'admin.nav.analytics': 'ការវិភាគ',
    'admin.nav.auditLogs': 'កំណត់ហេតុ',
    'admin.nav.export': 'នាំចេញទិន្នន័យ',
    'admin.nav.settings': 'ការកំណត់',
    'admin.nav.backup': 'បម្រុងទុកទិន្នន័យ',
    'admin.dashboard.title': 'ទិដ្ឋភាពទូទៅផ្ទាំងគ្រប់គ្រង',
    'admin.dashboard.subtitle': 'Grand Central Bistro',
    'admin.dashboard.period.today': 'ថ្ងៃនេះ',
    'admin.dashboard.period.week': 'សប្តាហ៍នេះ',
    'admin.dashboard.period.month': 'ខែនេះ',
    'admin.dashboard.quickExport': 'នាំចេញរហ័ស',
    'admin.dashboard.grossSales': 'ចំណូលសរុប',
    'admin.dashboard.totalTickets': 'វិក្កយបត្រសរុប',
    'admin.dashboard.totalGuests': 'ភ្ញៀវសរុប',
    'admin.dashboard.staff': 'បុគ្គលិកសេវាកម្ម និងផ្ទះបាយ',
    'admin.dashboard.revenueTitle': 'ល្បឿនចំណូលប្រចាំថ្ងៃ',
    'admin.dashboard.revenueSubtitle': 'ទិន្នន័យលក់ប្រចាំម៉ោង និងអត្រាបម្រើអតិថិជន',
    'admin.dashboard.revenue': 'ចំណូល',
    'admin.dashboard.averageTarget': 'គោលដៅមធ្យម',
    'admin.dashboard.channelTitle': 'ការបែងចែកបណ្តាញលក់',
    'admin.dashboard.channelSubtitle': 'លំហូរការកុម្ម៉ង់របស់អតិថិជន',
    'admin.dashboard.weekly': 'ប្រចាំសប្តាហ៍',
    'admin.dashboard.totalOrders': 'ការកុម្ម៉ង់សរុប',
    'admin.dashboard.recentOrders': 'ការកុម្ម៉ង់ថ្មីៗផ្ទាល់',
    'admin.dashboard.activeFloor': 'សកម្មភាពផ្ទាល់',
    'admin.dashboard.viewAll': 'មើលទាំងអស់',
    'admin.dashboard.floorPace': 'ល្បឿនសេវាកម្ម និងផ្ទះបាយ',
    'admin.dashboard.topItems': 'មុខម្ហូបលក់ដាច់បំផុត',
    'admin.dashboard.manageInventory': 'គ្រប់គ្រងស្តុកមុខម្ហូប',
    'admin.dashboard.notifications': 'បច្ចុប្បន្នភាពការកុម្ម៉ង់',
    'admin.dashboard.notificationsSub': 'សកម្មភាពថ្មីៗពីការកុម្ម៉ង់',
    'admin.dashboard.notificationsEmpty': 'មិនមានការជូនដំណឹងថ្មីទេ។',
    'admin.page.users.title': 'អ្នកប្រើប្រាស់',
    'admin.page.users.desc': 'គ្រប់គ្រងក្រុមការងារ តួនាទី និងសិទ្ធិប្រើប្រាស់។',
    'admin.page.categories.title': 'ប្រភេទមុខម្ហូប',
    'admin.page.categories.desc': 'រៀបចំប្រភេទមុខម្ហូបឱ្យមានរបៀបរៀបរយ និងងាយស្រួលស្វែងរក។',
    'admin.page.menu.title': 'មុខម្ហូប',
    'admin.page.menu.desc': 'ធ្វើបច្ចុប្បន្នភាពមុខម្ហូប តម្លៃ និងភាពអាចរកបាន។',
    'admin.page.tables.title': 'តុអាហារ',
    'admin.page.tables.desc': 'មើលតុទំនេរ និងគ្រប់គ្រងការរៀបចំតុ។',
    'admin.page.orders.title': 'ការកុម្ម៉ង់',
    'admin.page.orders.desc': 'ពិនិត្យការកុម្ម៉ង់របស់ភ្ញៀវ និងសម្រួលដល់ផ្ទះបាយ។',
    'admin.page.reports.title': 'របាយការណ៍',
    'admin.page.reports.desc': 'ពិនិត្យលទ្ធផលលក់របស់ភោជនីយដ្ឋាន។',
    'admin.page.analytics.title': 'ការវិភាគទិន្នន័យ',
    'admin.page.analytics.desc': 'ស្វែងយល់ពីទម្លាប់កុម្ម៉ង់ និងដំណើរការសេវាកម្ម។',
    'admin.page.export.title': 'នាំចេញទិន្នន័យ',
    'admin.page.export.desc': 'ទាញយកទិន្នន័យភោជនីយដ្ឋានតាមកាលបរិច្ឆេទ។',
    'admin.page.settings.title': 'ការកំណត់',
    'admin.page.settings.desc': 'គ្រប់គ្រងព័ត៌មានភោជនីយដ្ឋាន និងការកំណត់សេវាកម្ម។',
    'admin.page.backup.title': 'បម្រុងទុកទិន្នន័យ',
    'admin.page.backup.desc': 'បង្កើត និងស្តារទិន្នន័យបម្រុងទុក។',
    'admin.page.contacts.title': 'ទំនាក់ទំនង',
    'admin.page.contacts.desc': 'អានសាររបស់ភ្ញៀវ និងឆ្លើយតបទៅអតិថិជន។',
  },
}

function readSavedLocale() {
  try {
    const saved = localStorage.getItem(LOCALE_STORAGE_KEY)
    if (saved === 'km' || saved === 'en') return saved
  } catch {
    // Ignore storage errors
  }
  return 'en'
}

function readTranslationCache() {
  try {
    const parsed = JSON.parse(localStorage.getItem(CACHE_STORAGE_KEY) || '{}')
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

export const locale = ref(readSavedLocale())
export const isTranslating = ref(false)

const translationCache = reactive(readTranslationCache())
const inflight = new Map()
let activeCount = 0
let persistTimer = null

function persistCache() {
  clearTimeout(persistTimer)
  persistTimer = setTimeout(() => {
    try {
      const entries = Object.entries(translationCache).slice(-600)
      localStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(Object.fromEntries(entries)))
    } catch {
      // Ignore storage quota errors
    }
  }, 400)
}

function applyDocumentLanguage(lang) {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  root.lang = lang
  root.classList.toggle('lang-km', lang === 'km')
  root.classList.toggle('lang-en', lang === 'en')
}

applyDocumentLanguage(locale.value)

watch(locale, (lang) => {
  applyDocumentLanguage(lang)
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, lang)
  } catch {
    // Ignore storage errors
  }
})

export function setLocale(lang) {
  locale.value = lang === 'km' ? 'km' : 'en'
}

export function toggleLocale() {
  setLocale(locale.value === 'en' ? 'km' : 'en')
}

export function t(key, params) {
  const dict = messages[locale.value] || messages.en
  let text = dict[key] ?? messages.en[key] ?? key
  if (params && typeof params === 'object') {
    Object.entries(params).forEach(([k, v]) => {
      text = text.replaceAll(`{${k}}`, String(v))
    })
  }
  return text
}

export function tStatus(value) {
  const normalized = String(value || 'Pending').trim().toLowerCase().replaceAll('_', ' ')
  if (normalized.includes('pending')) return t('status.pending')
  if (normalized.includes('preparing')) return t('status.preparing')
  if (normalized.includes('in kitchen')) return t('status.inKitchen')
  if (normalized.includes('cooking')) return t('status.cooking')
  if (normalized.includes('ready')) return t('status.ready')
  if (normalized.includes('served')) return t('status.served')
  if (normalized.includes('completed')) return t('status.completed')
  if (normalized.includes('delivered')) return t('status.delivered')
  if (normalized.includes('cancelled') || normalized.includes('canceled')) return t('status.cancelled')
  if (normalized.includes('rejected')) return t('status.rejected')
  return tr(String(value || 'Pending'))
}

/**
 * Calls Google Translate API (Cloud Translation v2 if VITE_GOOGLE_TRANSLATE_API_KEY
 * is provided, otherwise the public Google Translate endpoint) with caching & deduplication.
 */
export async function translateWithGoogle(text, targetLang = locale.value) {
  const clean = String(text || '').trim()
  if (!clean) return ''
  const target = targetLang === 'km' ? 'km' : 'en'
  const cacheKey = `${target}::${clean}`

  if (translationCache[cacheKey]) return translationCache[cacheKey]
  if (inflight.has(cacheKey)) return inflight.get(cacheKey)

  const apiKey = import.meta.env.VITE_GOOGLE_TRANSLATE_API_KEY

  const promise = (async () => {
    activeCount += 1
    isTranslating.value = true
    try {
      let translated = ''
      if (apiKey) {
        const res = await fetch(
          `https://translation.googleapis.com/language/translate/v2?key=${encodeURIComponent(apiKey)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ q: clean, target, format: 'text' }),
          }
        )
        if (res.ok) {
          const json = await res.json()
          translated = json?.data?.translations?.[0]?.translatedText || ''
        }
      } else {
        const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(target)}&dt=t&q=${encodeURIComponent(clean)}`
        const res = await fetch(url)
        if (res.ok) {
          const json = await res.json()
          if (Array.isArray(json?.[0])) {
            translated = json[0].map((part) => (Array.isArray(part) ? part[0] : '')).join('')
          }
        }
      }

      const finalValue = (translated || clean).trim()
      translationCache[cacheKey] = finalValue
      persistCache()
      return finalValue
    } catch {
      return clean
    } finally {
      inflight.delete(cacheKey)
      activeCount = Math.max(0, activeCount - 1)
      isTranslating.value = activeCount > 0
    }
  })()

  inflight.set(cacheKey, promise)
  return promise
}

/**
 * Reactive template helper for dynamic API text (dish names, descriptions, categories).
 * Returns cached Google Translate output immediately and triggers a background API fetch if missing.
 */
export function tr(text) {
  const clean = String(text || '').trim()
  if (!clean) return ''
  const target = locale.value
  const hasKhmer = /[\u1780-\u17FF]/.test(clean)

  // Skip unnecessary API calls when text is already in the target script
  if (target === 'en' && !hasKhmer) return clean
  if (target === 'km' && hasKhmer) return clean

  const cacheKey = `${target}::${clean}`
  if (translationCache[cacheKey]) return translationCache[cacheKey]

  // Trigger async Google Translate fetch; Vue re-renders automatically when translationCache updates
  translateWithGoogle(clean, target)
  return clean
}

export function useI18n() {
  return {
    locale,
    isKhmer: computed(() => locale.value === 'km'),
    isTranslating,
    setLocale,
    toggleLocale,
    t,
    tr,
    tStatus,
    translateWithGoogle,
  }
}
