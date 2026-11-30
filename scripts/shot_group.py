import asyncio, sys
from playwright.async_api import async_playwright
URL=sys.argv[1]; OUT=sys.argv[2]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for name,vw,vh,mob in [("d",1440,900,False),("m",390,844,True)]:
            ctx = await b.new_context(viewport={"width":vw,"height":vh}, is_mobile=mob, has_touch=mob)
            pg = await ctx.new_page(); errs=[]
            pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.on("console", lambda m: m.type=="error" and errs.append(m.text))
            await pg.goto(URL, wait_until="networkidle"); await pg.wait_for_timeout(4000)
            # RF Group
            y = await pg.evaluate("document.getElementById('rf-group').getBoundingClientRect().top + scrollY")
            off = 80 if not mob else 420
            await pg.evaluate(f"scrollTo(0,{y}+{off})"); await pg.wait_for_timeout(2500)
            await pg.screenshot(path=f"{OUT}/{name}-group-0.png")
            btn = pg.locator("#rf-group button[aria-label='Feitosa Imóveis']")
            await btn.click(); await pg.wait_for_timeout(1200)
            if mob:
                await pg.evaluate(f"scrollTo(0,{y}+{off}+260)"); await pg.wait_for_timeout(600)
            await pg.screenshot(path=f"{OUT}/{name}-group-1.png")
            await pg.locator("#rf-group button[aria-label='Connect Academy']").click(); await pg.wait_for_timeout(1200)
            await pg.screenshot(path=f"{OUT}/{name}-group-2.png")
            # Story + prêmios
            y = await pg.evaluate("document.getElementById('reconhecimento').getBoundingClientRect().top + scrollY")
            await pg.evaluate(f"scrollTo(0,{y}-{vh}*0.35)"); await pg.wait_for_timeout(2000)
            await pg.screenshot(path=f"{OUT}/{name}-awards.png")
            y = await pg.evaluate("document.getElementById('sobre').getBoundingClientRect().top + scrollY")
            await pg.evaluate(f"scrollTo(0,{y}-60)"); await pg.wait_for_timeout(2000)
            await pg.screenshot(path=f"{OUT}/{name}-sobre.png")
            h = await pg.evaluate("document.documentElement.scrollHeight")
            print(name, "pageHeight", h, "errors", errs)
            await ctx.close()
        await b.close()
asyncio.run(main())
