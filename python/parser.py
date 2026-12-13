import bs4 
import requests

def parse_posts(html_string):
    soup = bs4.BeautifulSoup(html_string, "html.parser")
    posts = soup.find_all("tr", class_="athing submission")

    results = []

    for i in range(len(posts)):
        post_data = {}
        titleline = posts[i].find("span", class_="titleline")
        title = titleline.find("a").get_text()
        href = titleline.find("a").get("href")

        next_row = posts[i].find_next_sibling("tr")
        subtext = next_row.find("td", class_="subtext")
        date = subtext.find("span", class_="age")

        post_data["title"] = title
        post_data["href"] = href
        post_data["date"] = date.get("title")
        results.append(post_data)


    return results

block_tags = ["div", "li", "tr", "article", "section", "center", "main"]

def find_best_container(count):
    filtered = {}
    for key, value in count.items():
        tag = key.split(".")[0]
        classes = [c for c in key.split(".")[1:] if c]
        if not classes:
            continue
        if tag in block_tags:
            filtered[key] = value
    if not filtered:
        return None

    return max(filtered, key=lambda k: filtered[k])

def find_post_elements(html): 
    soup = bs4.BeautifulSoup(html, "html.parser")
    elements_with_a_and_href = soup.find_all("a", href=True)
    
    count = {}
    for element in elements_with_a_and_href:
        depth = 0
        for parent in element.parents:
            if depth > 10:
                break
            if parent.name in block_tags:
                name = parent.name
                classes = parent.get("class") or []
                links_inside = len(parent.find_all("a"))
                if links_inside <= 10:
                    type_key = name + "." + ".".join(classes)
                    count[type_key] = count.get(type_key, 0) + 1
            depth += 1

    return count


def generic_parse(html, url):
    soup = bs4.BeautifulSoup(html, "html.parser")
    articles = soup.find_all("article")
    print(f"Total articles found: {len(articles)}")

    found_elements = []

    for a in articles[:5]:
        title_tag = a.find("a")
        # print(f"  - {title_tag.get_text()[:50] if title_tag else 'NO LINK'}")

    if len(articles) >= 2:
        print(f"using article tags: {len(articles)}")
        
        found_elements = articles
    else:
        print("using frequency analysis")
        count = find_post_elements(html)
        type_key = find_best_container(count)

        if type_key is None:
            return []
        
        parts = type_key.split(".")
        tag = parts[0]
        classes = [c for c in parts[1:] if c] or None
        found_elements = soup.find_all(tag, class_=classes)

    posts_list = []

    for element in found_elements:
        title = ''
        href = ''
        image = None

        h2 = element.find(["h2", "h3"])
        heading = element.find(attrs={"role": "heading", "aria-level": "1"})
        first_a = next((a for a in element.find_all("a") if a.get_text().strip()), None)
        if h2:
            print(f"h2 text: {h2.get_text()[:40]}, h2 has a: {bool(h2.find('a'))}, article has href: {element.get('href')}, parent href: {element.parent.get('href') if element.parent else None}")

        # print(f"h2: {bool(h2)}, heading: {bool(heading)}, first_a: {first_a.get_text()[:30] if first_a else None}")
        
        if h2:
            a_tag = h2.find("a")
        else:
            heading = element.find(attrs={"role": "heading", "aria-level": "1"})
            if heading:
                a_tag = heading.find("a")
            else:
                a_tag = next((a for a in element.find_all("a") if a.get_text().strip()), None)
                
        if not a_tag:
            parent = element.parent
            if parent and parent.name == "a" and parent.get("href"):
                a_tag = parent
                
        if a_tag:
            title = a_tag.get_text().strip()
            href = a_tag.get("href", "")
            if href.startswith("/"):
                href = url + href

        img_tag = element.find("img")
        if img_tag:
            img_raw = img_tag.get("src") or None
            if img_raw and img_raw.startswith("/"):
                image = url + img_raw
            else:
                image = img_raw

        if title and href:
            posts_list.append({"title": title, "href": href, "image": image})

    return posts_list


# url = "https://www.walla.co.il/"
# html = requests.get(url).text

# generic_parse(html, url)

