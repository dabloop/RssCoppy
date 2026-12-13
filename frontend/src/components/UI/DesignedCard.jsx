import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import Typography from '@mui/material/Typography';
import CardActionArea from '@mui/material/CardActionArea';

export default function DesignedCard({ imgSrc, title, href, keyWords }) {

  const highlightKeywords = (text, keywords) => {
      if (!keywords) return text;
      const regex = new RegExp(`(${keywords})`, 'gi');
      const parts = text.split(regex);
      return parts.map((part, index) =>
          part.toLowerCase() === keywords.toLowerCase() 
              ? <span key={index} style={{ backgroundColor: '#FA8E43' }}>{part}</span> 
              : part
      );
  };
  return (
    <Card sx={{ maxWidth: 600, width: '100%'}}>
      <CardActionArea>
        {
          imgSrc ? (            
            <CardMedia
              onClick={() => window.open(href, '_blank')}
              component="img"
              height="140"
              image={imgSrc}
              alt={title}
            />
          ) : null
        }
        <CardContent>
          <Typography variant="h6" sx={{ color: 'text.secondary' }}>
            {highlightKeywords(title, keyWords)}
          </Typography>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}

export { DesignedCard };