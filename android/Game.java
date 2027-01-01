package game.meowcha.rush;
import android.app.Activity;
import android.os.Bundle;
import android.view.*;
import android.webkit.*;
import android.widget.TextView;
import java.io.*;
public final class Game extends Activity {
 private WebView web;
 private static final String PAGE="https://appassets.androidplatform.net/index.html";
 @Override public void onCreate(Bundle b){
  super.onCreate(b);
  web=new WebView(this);
  web.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener(){
   public WindowInsets onApplyWindowInsets(View v,WindowInsets in){
    v.setPadding(in.getSystemWindowInsetLeft(),in.getSystemWindowInsetTop(),in.getSystemWindowInsetRight(),in.getSystemWindowInsetBottom());return in;
   }
  });
  WebSettings s=web.getSettings();
  s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setAllowFileAccess(false);s.setAllowContentAccess(false);
  web.setWebViewClient(new WebViewClient(){
   public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest r){return !PAGE.equals(r.getUrl().toString());}
   public WebResourceResponse shouldInterceptRequest(WebView w,WebResourceRequest r){
    if(PAGE.equals(r.getUrl().toString()))try{
     return new WebResourceResponse("text/html","UTF-8",getAssets().open("index.html"));
    }catch(IOException ex){return null;}
    return r.getUrl().getScheme().equals("https")?new WebResourceResponse("text/plain","UTF-8",null):null;
   }
  });
  setContentView(web);web.loadUrl(PAGE);
 }
 @Override public void onPause(){web.evaluateJavascript("document.dispatchEvent(new Event('gamepause'))",null);web.onPause();super.onPause();}
 @Override public void onResume(){super.onResume();web.onResume();}
 @Override public void onBackPressed(){web.evaluateJavascript("document.dispatchEvent(new Event('gameback'))",null);}
 @Override public void onDestroy(){web.destroy();super.onDestroy();}
}
