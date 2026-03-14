const NEWS_URL = 'api/berita.php';

const getNews = async () => {
    try {
        const response = await fetch(`${NEWS_URL}?action=get_all`);
        const result = await response.json();
        
        if (result.status === 'success') {
            return result.data;
        }
        return [];
    } catch (error) {
        console.error("Error fetching news: ", error);
        return [];
    }
};

window.newsHandler = {
    getNews
};
