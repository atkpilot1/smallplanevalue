import { test, expect } from './fixtures'
import { openApp } from './helpers'

const FILM_HREF = 'https://www.youtube.com/shorts/BYCzbqjypqg'

test('homepage shows A Prayer for Peace and points at the YouTube film', async ({ page }) => {
  await openApp(page)
  const film = page.getByRole('complementary', { name: 'A Prayer for Peace' })
  await expect(film).toBeVisible()
  const link = film.getByRole('link', { name: 'A Prayer for Peace' })
  await expect(link).toBeVisible()
  await expect(link).toHaveAttribute('href', FILM_HREF)
  await expect(link).toHaveAttribute('target', '_blank')

  const popupPromise = page.waitForEvent('popup')
  await link.click()
  const popup = await popupPromise
  await expect(popup).toHaveURL(/youtube\.com\/.*BYCzbqjypqg/)
  await popup.close()
})

test('homepage film link stays visible on a phone-width viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await openApp(page)
  const link = page.getByRole('link', { name: 'A Prayer for Peace' })
  await expect(link).toBeVisible()
  await expect(link).toHaveAttribute('href', FILM_HREF)

  const popupPromise = page.waitForEvent('popup')
  await link.click()
  const popup = await popupPromise
  await expect(popup).toHaveURL(/youtube\.com\/.*BYCzbqjypqg/)
  await popup.close()
})
