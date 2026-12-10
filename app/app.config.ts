export default defineAppConfig({
  ui: {
    colors: {
      primary: 'orange',
      secondary: 'amber',
      neutral: 'stone'
    },
    skeleton: {
      base: 'animate-pulse rounded-2xl bg-[#EFECEB] dark:bg-[#262424]'
    },
    pagination: {
      slots: {
        list: 'flex items-center gap-1',
        item: 'rounded-full',
        first: 'rounded-full',
        prev: 'rounded-full',
        next: 'rounded-full',
        last: 'rounded-full'
      }
    }
  }
})
