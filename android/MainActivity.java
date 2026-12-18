package com.episode.sealookon;

import android.app.*;
import android.content.*;
import android.os.Bundle;
import android.net.Uri;
import android.webkit.*;
import android.print.PrintManager;
import android.widget.Toast;
import java.util.*;
import java.io.*;

public class MainActivity extends Activity {
    private static final String ROOT="https://appassets.androidplatform.net/";
    WebView web;
    ValueCallback<Uri[]> pending;
    String snapshot;
    public void onCreate(Bundle state){
        super.onCreate(state);
        web=new WebView(this);
        setContentView(web);
        if(android.os.Build.VERSION.SDK_INT>=35){
            getWindow().setDecorFitsSystemWindows(false);
            web.setOnApplyWindowInsetsListener((v,i)->{
                android.graphics.Insets a=i.getInsets(android.view.WindowInsets.Type.systemBars() |
                    android.view.WindowInsets.Type.displayCutout() | android.view.WindowInsets.Type.ime());
                v.setPadding(a.left,a.top,a.right,a.bottom);
                return i;
            });
        }
        WebSettings s=web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        web.addJavascriptInterface(new LocalActions(),"OnDevice");
        web.setWebViewClient(new WebViewClient(){
            public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest r){
                Uri u=r.getUrl();
                if(r.isForMainFrame() && "https".equals(u.getScheme()) && r.hasGesture())
                    try{ startActivity(new Intent(Intent.ACTION_VIEW,u)); }catch(ActivityNotFoundException ignored){}
                return true;
            }
            public WebResourceResponse shouldInterceptRequest(WebView w,WebResourceRequest r){
                Uri uri=r.getUrl();
                if(!uri.toString().startsWith(ROOT)){
                    if("i.ytimg.com".equals(uri.getHost()) && "https".equals(uri.getScheme()) &&
                        uri.getPath().endsWith(".jpg") && !r.isForMainFrame())return null;
                    return missing();
                }
                String path=uri.getPath().substring(1);
                if(!path.matches("[A-Za-z0-9_./-]+") || path.contains(".."))return missing();
                try{
                    InputStream in=getAssets().open(path);
                    String ext=path.substring(path.lastIndexOf('.')+1);
                    String mime=MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext);
                    if(ext.equals("js"))mime="application/javascript";
                    if(ext.equals("css"))mime="text/css";
                    if(mime==null)mime="application/octet-stream";
                    if(mime.startsWith("video/")||mime.startsWith("audio/")){
                        int size=in.available();
                        Map<String,String> h=new HashMap<>();
                        h.put("Accept-Ranges","bytes");
                        String range=null;
                        for(Map.Entry<String,String> e:r.getRequestHeaders().entrySet())
                            if(e.getKey().equalsIgnoreCase("Range"))range=e.getValue();
                        if(range!=null && range.matches("bytes=[0-9]+-[0-9]*")){
                            int dash=range.indexOf('-'),start=Integer.parseInt(range.substring(6,dash));
                            int end=range.endsWith("-")?size-1:Math.min(size-1,Integer.parseInt(range.substring(dash+1)));
                            if(start>end || in.skip(start)!=start){in.close();return missing();}
                            int n=end-start+1;
                            byte[] bytes=new byte[n];
                            try(DataInputStream din=new DataInputStream(in)){din.readFully(bytes);}
                            h.put("Content-Range","bytes "+start+"-"+end+"/"+size);
                            h.put("Content-Length",""+n);
                            return new WebResourceResponse(mime,null,206,"Partial Content",h,new ByteArrayInputStream(bytes));
                        }
                        h.put("Content-Length",""+size);
                        return new WebResourceResponse(mime,null,200,"OK",h,in);
                    }
                    return new WebResourceResponse(mime,"UTF-8",in);
                }catch(Exception e){return missing();}
            }
        });
        web.setWebChromeClient(new WebChromeClient(){
            public boolean onShowFileChooser(WebView w,ValueCallback<Uri[]> cb,FileChooserParams p){
                if(pending!=null)pending.onReceiveValue(null);
                pending=cb;
                String type=Arrays.toString(p.getAcceptTypes()).contains("video")?"video/*":"image/*";
                Intent pick=new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType(type).putExtra(Intent.EXTRA_ALLOW_MULTIPLE,p.getMode()==FileChooserParams.MODE_OPEN_MULTIPLE);
                try{startActivityForResult(pick,1);}catch(ActivityNotFoundException e){pending=null;cb.onReceiveValue(null);}
                return true;
            }
        });
        web.loadUrl(ROOT+"index.html");
    }
    private WebResourceResponse missing(){
        return new WebResourceResponse("text/plain","UTF-8",404,"Not found",null,new ByteArrayInputStream(new byte[0]));
    }
    public final class LocalActions{
        @JavascriptInterface public void savePhoto(String data){
            if(data==null||data.length()>16000000||!data.startsWith("data:image/jpeg;base64,"))return;
            runOnUiThread(()->{
                if(snapshot!=null)return;
                snapshot=data.substring(data.indexOf(',')+1);
                try{startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                     .setType("image/jpeg").putExtra(Intent.EXTRA_TITLE,"SEALOOK-"+System.currentTimeMillis()+".jpg"),2);}
                catch(ActivityNotFoundException e){snapshot=null;}
            });
        }
        @JavascriptInterface public void printBook(){
            runOnUiThread(()->((PrintManager)getSystemService(PRINT_SERVICE)).print("SEALOOK ON",web.createPrintDocumentAdapter("SEALOOK ON"),null));
        }
    }
    protected void onActivityResult(int req,int code,Intent result){
        super.onActivityResult(req,code,result);
        if(req==1 && pending!=null){
            List<Uri> selected=new ArrayList<>();
            if(code==RESULT_OK && result!=null){
                ClipData clips=result.getClipData();
                if(clips!=null){for(int i=0;i<clips.getItemCount();i++)selected.add(clips.getItemAt(i).getUri());}
                else if(result.getData()!=null)selected.add(result.getData());
            }
            selected.removeIf(u->u==null||!"content".equals(u.getScheme()));
            pending.onReceiveValue(selected.isEmpty()?null:selected.toArray(new Uri[0]));
            pending=null;
        }
        if(req==2){
            String data=snapshot;snapshot=null;
            if(data!=null && code==RESULT_OK && result!=null && result.getData()!=null && "content".equals(result.getData().getScheme())){
                new Thread(()->{
                    try(OutputStream out=getContentResolver().openOutputStream(result.getData())){
                        out.write(android.util.Base64.decode(data,0));
                    }catch(Exception e){runOnUiThread(()->Toast.makeText(this,"저장하지 못했어요",Toast.LENGTH_LONG).show());}
                }).start();
            }
        }
    }
    public void onBackPressed(){
        web.evaluateJavascript("(function(){let f=document.querySelector('.fillScreen');if(f)f.classList.remove('fillScreen');else if(modal.open)modal.close();else if(page!=='home')go('home');else return false;return true})()",v->{if(!"true".equals(v))finish();});
    }
    protected void onPause(){web.onPause();super.onPause();}
    protected void onResume(){super.onResume();web.onResume();}
    protected void onDestroy(){web.removeJavascriptInterface("OnDevice");web.destroy();super.onDestroy();}
}
