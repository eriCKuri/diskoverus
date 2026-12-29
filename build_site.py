"""Rebuilds everything that is made from the content files. Run from the repo root:  python3 build_site.py"""
import build_light, build_layout, build_answers, build_news, build_posts, build_images, build_credits, build_links, build_security, build_seo
build_links.start()
build_light.main(); build_layout.main(); build_answers.main(); build_news.main(); build_posts.main(); build_images.main(); build_credits.main(); build_seo.main(); build_links.finish(); build_security.main()
